const { pool } = require("../config/db");
const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const accountModel = require("../models/account.model");
const userModel = require("../models/user.model");
const emailService = require("../services/email.service");
const { generateReceiptPdf } = require("../services/receiptPdf.service");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function createTransaction(req, res) {
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: "FromAccount, toAccount, amount and idempotencyKey are required",
    });
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({
      message: "Amount must be a positive number",
    });
  }

  if (!UUID_RE.test(fromAccount) || !UUID_RE.test(toAccount)) {
    return res.status(400).json({
      message: "Invalid fromAccount or toAccount",
    });
  }

  if (fromAccount === toAccount) {
    return res.status(400).json({
      message: "From and To accounts must be different",
    });
  }

  const fromUserAccount = await accountModel.findById(fromAccount);
  const toUserAccount = await accountModel.findById(toAccount);

  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({
      message: "Invalid fromAccount or toAccount",
    });
  }

  // Idempotency check
  const existing = await transactionModel.findByIdempotencyKey(idempotencyKey);
  if (existing) {
    if (existing.status === "COMPLETED") {
      return res.status(200).json({
        message: "Transaction already processed",
        transaction: existing,
      });
    }
    if (existing.status === "PENDING") {
      return res.status(200).json({
        message: "Transaction is still processing",
      });
    }
    if (existing.status === "FAILED") {
      return res.status(500).json({
        message: "Transaction processing failed, please retry",
      });
    }
    if (existing.status === "REVERSED") {
      return res.status(500).json({
        message: "Transaction was reversed, please retry",
      });
    }
  }

  if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
    return res.status(400).json({
      message: "Both fromAccount and toAccount must be ACTIVE to process transaction",
    });
  }

  const balance = await accountModel.getBalance(fromUserAccount._id);
  if (balance < numericAmount) {
    return res.status(400).json({
      message: `Insufficient balance. Current balance is ${balance}. Requested amount is ${numericAmount}`,
    });
  }

  let transaction;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock sender account row to serialize concurrent debits
    await client.query("SELECT id FROM accounts WHERE id = $1 FOR UPDATE", [fromAccount]);

    transaction = await transactionModel.create(
      {
        fromAccount,
        toAccount,
        amount: numericAmount,
        idempotencyKey,
        status: "PENDING",
      },
      client
    );

    await ledgerModel.create(
      {
        account: fromAccount,
        amount: numericAmount,
        transaction: transaction._id,
        type: "DEBIT",
      },
      client
    );

    await ledgerModel.create(
      {
        account: toAccount,
        amount: numericAmount,
        transaction: transaction._id,
        type: "CREDIT",
      },
      client
    );

    transaction = await transactionModel.updateStatus(transaction._id, "COMPLETED", client);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    return res.status(400).json({
      message: "Transaction is Pending due to some issue, please retry after sometime",
    });
  } finally {
    client.release();
  }

  // Return immediately after DB commit; dispatch debit & credit emails asynchronously
  res.status(201).json({
    message: "Transaction completed successfully",
    transaction,
  });

  Promise.resolve()
    .then(async () => {
      const baseDetails = {
        transactionId: transaction._id,
        fromAccount,
        toAccount,
        amount: numericAmount,
        status: transaction.status || "COMPLETED",
        createdAt: transaction.createdAt,
      };

      const receiverUser = await userModel.findById(toUserAccount.user);

      const tasks = [
        (async () => {
          let debitAttachment = null;
          try {
            const pdf = await generateReceiptPdf({ ...baseDetails, type: "DEBIT" });
            debitAttachment = { name: pdf.filename, content: pdf.buffer };
          } catch (pdfErr) {
            console.error("Debit receipt PDF generation failed:", pdfErr.message);
          }
          await emailService.sendTransactionEmail(
            req.user.email,
            req.user.name,
            numericAmount,
            toAccount,
            debitAttachment,
            {
              recipientName:
                receiverUser?.name || `#${String(toAccount).slice(-6).toUpperCase()}`,
              transactionId: transaction._id,
              createdAt: transaction.createdAt,
            }
          );
        })(),
      ];

      if (receiverUser && receiverUser.email) {
        tasks.push(
          (async () => {
            let creditAttachment = null;
            try {
              const pdf = await generateReceiptPdf({ ...baseDetails, type: "CREDIT" });
              creditAttachment = { name: pdf.filename, content: pdf.buffer };
            } catch (pdfErr) {
              console.error("Credit receipt PDF generation failed:", pdfErr.message);
            }
            await emailService.sendCreditTransactionEmail(
              receiverUser.email,
              receiverUser.name,
              numericAmount,
              fromAccount,
              creditAttachment,
              {
                senderName:
                  req.user.name || `#${String(fromAccount).slice(-6).toUpperCase()}`,
                transactionId: transaction._id,
                createdAt: transaction.createdAt,
              }
            );
          })()
        );
      }

      await Promise.allSettled(tasks);
    })
    .catch((emailErr) => {
      console.error("Async transaction email error:", emailErr.message);
    });
}

async function createInitialFundsTransaction(req, res) {
  const { toAccount, amount, idempotencyKey } = req.body;

  if (!toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: "toAccount, amount and idempotencyKey are required",
    });
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({
      message: "Amount must be a positive number",
    });
  }

  if (!UUID_RE.test(toAccount)) {
    return res.status(400).json({
      message: "Invalid toAccount",
    });
  }

  const toUserAccount = await accountModel.findById(toAccount);
  if (!toUserAccount) {
    return res.status(400).json({
      message: "Invalid toAccount",
    });
  }

  const fromUserAccount = await accountModel.findOne({
    user: req.user._id,
  });

  if (!fromUserAccount) {
    return res.status(400).json({
      message: "System user account not found",
    });
  }

  const client = await pool.connect();
  let transaction;

  try {
    await client.query("BEGIN");

    transaction = await transactionModel.create(
      {
        fromAccount: fromUserAccount._id,
        toAccount,
        amount: numericAmount,
        idempotencyKey,
        status: "PENDING",
      },
      client
    );

    await ledgerModel.create(
      {
        account: fromUserAccount._id,
        amount: numericAmount,
        transaction: transaction._id,
        type: "DEBIT",
      },
      client
    );

    await ledgerModel.create(
      {
        account: toAccount,
        amount: numericAmount,
        transaction: transaction._id,
        type: "CREDIT",
      },
      client
    );

    transaction = await transactionModel.updateStatus(transaction._id, "COMPLETED", client);

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    return res.status(400).json({
      message: err.message || "Initial funds transaction failed",
    });
  } finally {
    client.release();
  }

  return res.status(201).json({
    message: "Initial funds transaction completed successfully",
    transaction,
  });
}

const DEMO_FUND_AMOUNT = 5000;

/**
 * Ensures the internal system bank user & account exist, then credits ₹5,000
 * to the user's selected ACTIVE wallet using a real double-entry ledger commit.
 */
async function claimDemoFunds(req, res) {
  const { toAccount, idempotencyKey } = req.body || {};

  if (!toAccount || !UUID_RE.test(toAccount)) {
    return res.status(400).json({ message: "Valid toAccount is required" });
  }

  const targetAccount = await accountModel.findOne({
    _id: toAccount,
    user: req.user._id,
  });

  if (!targetAccount) {
    return res.status(404).json({ message: "Account Not Found" });
  }
  if (targetAccount.status !== "ACTIVE") {
    return res.status(400).json({ message: "Account must be ACTIVE to receive funds" });
  }

  const txKey = idempotencyKey || `demo-${toAccount}-${Date.now()}`;
  const client = await pool.connect();
  let transaction;

  try {
    await client.query("BEGIN");

    // Find or create the internal system bank user
    let sysUserRes = await client.query(
      "SELECT id FROM users WHERE is_system_user = TRUE LIMIT 1"
    );
    let systemUserId;
    if (sysUserRes.rows.length) {
      systemUserId = sysUserRes.rows[0].id;
    } else {
      const insertedUser = await client.query(
        `INSERT INTO users (email, name, password, is_system_user)
         VALUES ($1, $2, $3, TRUE)
         ON CONFLICT (email) DO UPDATE SET is_system_user = TRUE
         RETURNING id`,
        ["system@ledger.internal", "Ledger Reserve Bank", "SYSTEM_LOCKED_ACCOUNT"]
      );
      systemUserId = insertedUser.rows[0].id;
    }

    // Find or create the system bank's INR account
    let sysAccRes = await client.query(
      "SELECT id FROM accounts WHERE user_id = $1 LIMIT 1",
      [systemUserId]
    );
    let systemAccountId;
    if (sysAccRes.rows.length) {
      systemAccountId = sysAccRes.rows[0].id;
    } else {
      const insertedAcc = await client.query(
        `INSERT INTO accounts (user_id, status, currency)
         VALUES ($1, 'ACTIVE', 'INR')
         RETURNING id`,
        [systemUserId]
      );
      systemAccountId = insertedAcc.rows[0].id;
    }

    transaction = await transactionModel.create(
      {
        fromAccount: systemAccountId,
        toAccount,
        amount: DEMO_FUND_AMOUNT,
        idempotencyKey: txKey,
        status: "PENDING",
      },
      client
    );

    await ledgerModel.create(
      {
        account: systemAccountId,
        amount: DEMO_FUND_AMOUNT,
        transaction: transaction._id,
        type: "DEBIT",
      },
      client
    );

    await ledgerModel.create(
      {
        account: toAccount,
        amount: DEMO_FUND_AMOUNT,
        transaction: transaction._id,
        type: "CREDIT",
      },
      client
    );

    transaction = await transactionModel.updateStatus(transaction._id, "COMPLETED", client);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    return res.status(400).json({
      message: err.message || "Could not add demo funds",
    });
  } finally {
    client.release();
  }

  return res.status(201).json({
    message: "Added ₹5,000.00 demo funds",
    amount: DEMO_FUND_AMOUNT,
    transaction,
  });
}

module.exports = {
  createTransaction,
  createInitialFundsTransaction,
  claimDemoFunds,
};
