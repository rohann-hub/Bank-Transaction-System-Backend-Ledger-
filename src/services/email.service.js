const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const apiKey = process.env.BREVO_API_KEY;
const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_USER;
const senderName = process.env.BREVO_SENDER_NAME || "Backend Ledger";

if (!apiKey || !senderEmail) {
  console.warn(
    "Brevo email not fully configured (set BREVO_API_KEY and BREVO_SENDER_EMAIL); email delivery is disabled"
  );
} else {
  console.log("Brevo transactional email service configured");
}

// Send an email via Brevo Transactional Email API (with optional PDF attachments)
const sendEmail = async (to, subject, text, html, attachments = []) => {
  if (!apiKey || !senderEmail) {
    console.warn(`Skipping email to ${to} (BREVO_API_KEY or BREVO_SENDER_EMAIL missing)`);
    return;
  }

  try {
    const payload = {
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    };

    if (attachments.length) {
      payload.attachment = attachments.map((att) => ({
        name: att.name,
        content: Buffer.isBuffer(att.content)
          ? att.content.toString("base64")
          : att.content,
      }));
    }

    const res = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("Error sending email via Brevo:", res.status, data);
      return;
    }

    console.log("Message sent via Brevo:", data.messageId || "ok");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

async function sendRegistrationEmail(userEmail, name) {
  const subject = "You’re in — Welcome to LedgerFlow.";
  const text = `Hi ${name},

Your Ledger. account is live. We built this platform to make financial tracking transparent, fast, and verifiable down to the last paisa.

Here is what you can do right away:
• Spin up an INR wallet directly from your dashboard.
• Load ₹5,000 in demo funds with a single click.
• Send instant transfers locked into an immutable double-entry ledger, and download a crisp thermal receipt PDF every time you flex a payment.

Jump in and run your first transaction whenever you're ready.

Best,
Team LedgerFlow.`;

  const html = `<div style="font-family:Inter,Arial,sans-serif;color:#111111;line-height:1.6;max-width:560px;">
  <p>Hi ${name},</p>
  <p>Your <strong>Ledger<span style="color:#f26b1d;">.</span></strong> account is live. We built this platform to make financial tracking transparent, fast, and verifiable down to the last paisa.</p>
  <p>Here is what you can do right away:</p>
  <ul>
    <li>Spin up an INR wallet directly from your dashboard.</li>
    <li>Load ₹5,000 in demo funds with a single click.</li>
    <li>Send instant transfers locked into an immutable double-entry ledger, and download a crisp thermal receipt PDF every time you flex a payment.</li>
  </ul>
  <p>Jump in and run your first transaction whenever you're ready.</p>
  <p>Best,<br><strong>Team LedgerFlow<span style="color:#f26b1d;">.</span></strong></p>
</div>`;

  await sendEmail(userEmail, subject, text, html);
}

function formatISTEmail(dateValue) {
  const date = dateValue ? new Date(dateValue) : new Date();
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

async function sendTransactionEmail(
  userEmail,
  name,
  amount,
  toAccount,
  attachment = null,
  meta = {}
) {
  const recipient = meta.recipientName || toAccount;
  const txId = meta.transactionId || "N/A";
  const dateTime = formatISTEmail(meta.createdAt);
  const subject = `Transfer complete: ₹${amount} sent to ${recipient} 💸`;

  const text = `Hi ${name},

Done and dusted ₹${amount} has officially landed in ${recipient}’s wallet. Fast, atomic, and verified down to the last paisa on our double-entry ledger.

Quick Snapshot:
• Amount: ₹${amount}
• Transaction ID: ${txId}
• Date & Time: ${dateTime}

Your crisp thermal receipt PDF is ready in Activity whenever you want to flex the proof.

Best,
Team Ledger.`;

  const html = `<div style="font-family:Inter,Arial,sans-serif;color:#111111;line-height:1.6;max-width:560px;">
  <p>Hi ${name},</p>
  <p>Done and dusted—<strong>₹${amount}</strong> has officially landed in <strong>${recipient}</strong>’s wallet. Fast, atomic, and verified down to the last paisa on our double-entry ledger.</p>
  <p><strong>Quick Snapshot:</strong></p>
  <ul>
    <li><strong>Amount:</strong> ₹${amount}</li>
    <li><strong>Transaction ID:</strong> <code>${txId}</code></li>
    <li><strong>Date &amp; Time:</strong> ${dateTime} (IST)</li>
  </ul>
  <p>Your crisp thermal receipt PDF is ready in Activity whenever you want to flex the proof.</p>
  <p>Best,<br><strong>Team Ledger<span style="color:#f26b1d;">.</span></strong></p>
</div>`;

  await sendEmail(userEmail, subject, text, html, attachment ? [attachment] : []);
}

async function sendCreditTransactionEmail(
  userEmail,
  name,
  amount,
  fromAccount,
  attachment = null,
  meta = {}
) {
  const sender = meta.senderName || fromAccount;
  const txId = meta.transactionId || "N/A";
  const dateTime = formatISTEmail(meta.createdAt);
  const subject = `Balance update! ₹${amount} credited from ${sender} ⚡`;

  const text = `Hi ${name},

Look who’s getting paid ${sender} just dropped ₹${amount} into your Ledger. wallet. Instant settlement, zero lag, and verified down to the last paisa on our double-entry ledger.

Quick Snapshot:
• Amount Credited: + ₹${amount}
• Transaction ID: ${txId}
• Date & Time: ${dateTime}

Your crisp thermal receipt PDF is waiting in Activity if you need the proof.

Best,
Team Ledger.`;

  const html = `<div style="font-family:Inter,Arial,sans-serif;color:#111111;line-height:1.6;max-width:560px;">
  <p>Hi ${name},</p>
  <p>Look who’s getting paid <strong>${sender}</strong> just dropped <strong>₹${amount}</strong> into your <strong>Ledger<span style="color:#f26b1d;">.</span></strong> wallet. Instant settlement, zero lag, and verified down to the last paisa on our double-entry ledger.</p>
  <p><strong>Quick Snapshot:</strong></p>
  <ul>
    <li><strong>Amount Credited:</strong> + ₹${amount}</li>
    <li><strong>Transaction ID:</strong> <code>${txId}</code></li>
    <li><strong>Date &amp; Time:</strong> ${dateTime} (IST)</li>
  </ul>
  <p>Your crisp thermal receipt PDF is waiting in Activity if you need the proof.</p>
  <p>Best,<br><strong>Team Ledger<span style="color:#f26b1d;">.</span></strong></p>
</div>`;

  await sendEmail(userEmail, subject, text, html, attachment ? [attachment] : []);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Failed";
  const text = `Hello ${name},\n\nWe regret to inform you that your transaction of ₹${amount} to account ${toAccount} has failed. Please try again later.\n\nBest regards,\nThe Backend Ledger Team`;
  const html = `<p>Hello ${name},</p><p>We regret to inform you that your transaction of ₹${amount} to account ${toAccount} has failed. Please try again later.</p><p>Best regards,<br>The Backend Ledger Team</p>`;

  await sendEmail(userEmail, subject, text, html);
}

module.exports = {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendCreditTransactionEmail,
  sendTransactionFailureEmail,
};
