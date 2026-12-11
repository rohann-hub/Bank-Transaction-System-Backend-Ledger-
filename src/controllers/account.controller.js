const accountModel = require("../models/account.model");
const userModel = require("../models/user.model");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function createAccountController(req, res) {
  const user = req.user;
  const account = await accountModel.create({
    user: user._id,
  });

  return res.status(201).json({
    account,
  });
}

async function getUserAccountsController(req, res) {
  const accounts = await accountModel.findByUser(req.user._id);

  return res.status(200).json({
    accounts,
  });
}

async function getAccountBalanceController(req, res) {
  const { accountID } = req.params;

  if (!UUID_RE.test(accountID)) {
    return res.status(404).json({
      message: "Account Not Found",
    });
  }

  const account = await accountModel.findOne({
    _id: accountID,
    user: req.user._id,
  });

  if (!account) {
    return res.status(404).json({
      message: "Account Not Found",
    });
  }

  const balance = await accountModel.getBalance(account._id);

  return res.status(200).json({
    accountID: account._id,
    balance,
  });
}

async function deleteAccountController(req, res) {
  const { accountID } = req.params;
  const { password } = req.body || {};

  if (!UUID_RE.test(accountID)) {
    return res.status(404).json({ message: "Account Not Found" });
  }

  if (!password) {
    return res.status(400).json({
      message: "Password verification is required to delete an account",
    });
  }

  const user = await userModel.findById(req.user._id, { includePassword: true });
  const validPassword = user && (await userModel.comparePassword(password, user.password));
  if (!validPassword) {
    return res.status(401).json({
      message: "Incorrect password. Verification failed",
    });
  }

  const account = await accountModel.findOne({
    _id: accountID,
    user: req.user._id,
  });

  if (!account) {
    return res.status(404).json({ message: "Account Not Found" });
  }

  const balance = await accountModel.getBalance(account._id);
  if (balance !== 0) {
    return res.status(400).json({
      message: `Account balance must be ₹0.00 before deleting (current: ₹${balance})`,
    });
  }

  const result = await accountModel.deleteOrClose(account._id, req.user._id);
  return res.status(200).json({
    message:
      result.action === "closed"
        ? "Account closed (ledger history preserved)"
        : "Account deleted successfully",
    ...result,
  });
}

module.exports = {
  createAccountController,
  getUserAccountsController,
  getAccountBalanceController,
  deleteAccountController,
};
