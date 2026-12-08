const PDFDocument = require("pdfkit");

const COLORS = {
  paper: "#fdfcfa",
  card: "#ffffff",
  line: "#e8e4de",
  ink: "#111111",
  text2: "#5a5a5a",
  text3: "#8a8a8a",
  blue: "#2348e6",
  orange: "#f26b1d",
  ok: "#1f9d55",
  okBg: "#eaf7ef",
};

const inrNumberFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function shortId(id) {
  if (!id || typeof id !== "string") return "------";
  return id.slice(-6).toUpperCase();
}

function formatIST(dateValue) {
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

/**
 * Draw crisp vector ₹ (U+20B9) so it renders cleanly in all PDF viewers
 * without relying on OS-specific TTF fonts.
 */
function drawRupeeSymbol(doc, x, y, size, color, strokeWidth = 1.2) {
  doc.save();
  doc.strokeColor(color).lineWidth(strokeWidth).lineCap("round").lineJoin("round");
  doc.moveTo(x, y + size * 0.14).lineTo(x + size * 0.68, y + size * 0.14).stroke();
  doc.moveTo(x, y + size * 0.36).lineTo(x + size * 0.68, y + size * 0.36).stroke();
  doc
    .moveTo(x + size * 0.16, y + size * 0.14)
    .bezierCurveTo(
      x + size * 0.56,
      y + size * 0.14,
      x + size * 0.56,
      y + size * 0.58,
      x + size * 0.14,
      y + size * 0.58
    )
    .lineTo(x, y + size * 0.58)
    .lineTo(x + size * 0.54, y + size * 0.96)
    .stroke();
  doc.restore();
}

function drawRupeeAmountRight(doc, amount, rightX, y, fontName, fontSize, color) {
  const numStr = inrNumberFormatter.format(Number(amount) || 0);
  doc.font(fontName).fontSize(fontSize).fillColor(color);
  const numWidth = doc.widthOfString(numStr);
  const symbolSize = fontSize * 0.78;
  const symbolX = rightX - numWidth - symbolSize - 2;
  drawRupeeSymbol(doc, symbolX, y + fontSize * 0.12, symbolSize, color, fontSize >= 12 ? 1.4 : 1.1);
  doc.text(numStr, rightX - numWidth, y, { lineBreak: false });
}

function drawDashedDivider(doc, x1, x2, y) {
  doc.save();
  doc.strokeColor(COLORS.line).lineWidth(1).dash(3, { space: 3 });
  doc.moveTo(x1, y).lineTo(x2, y).stroke();
  doc.undash();
  doc.restore();
}

function drawSawtoothEdge(doc, x, y, width, toothW, toothH, pointUp = true) {
  doc.save();
  doc.fillColor(COLORS.card);
  doc.moveTo(x, pointUp ? y + toothH : y);
  for (let cx = x; cx < x + width; cx += toothW) {
    const nextX = Math.min(cx + toothW, x + width);
    const midX = (cx + nextX) / 2;
    doc.lineTo(midX, pointUp ? y : y + toothH);
    doc.lineTo(nextX, pointUp ? y + toothH : y);
  }
  doc.closePath().fill();
  doc.restore();
}

function drawBarcode(doc, code, centerX, y, height = 30) {
  const bars = [];
  let x = 2;
  const maxW = 190;
  bars.push({ x, w: 2 }); x += 4;
  bars.push({ x, w: 2 }); x += 5;

  const str = String(code || "LEDGER");
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    const seq = [(c % 3) + 1, ((c >> 2) % 2) + 1, ((c >> 4) % 3) + 1, ((c >> 1) % 2) + 1];
    seq.forEach((v, idx) => {
      if (x + v < maxW - 10) {
        if (idx % 2 === 0) bars.push({ x, w: v });
        x += v + 1.5;
      }
    });
  }
  bars.push({ x: maxW - 8, w: 2 });
  bars.push({ x: maxW - 4, w: 2 });

  const startX = centerX - maxW / 2;
  doc.save().fillColor(COLORS.ink);
  bars.forEach((b) => {
    doc.rect(startX + b.x, y, b.w, height).fill();
  });
  doc.restore();
}

/**
 * Generates an in-memory PDF receipt Buffer matching the Paper + Ink UI receipt design.
 * @param {Object} details
 * @param {"DEBIT"|"CREDIT"} details.type
 * @param {string} details.transactionId
 * @param {string} details.fromAccount
 * @param {string} details.toAccount
 * @param {number} details.amount
 * @param {string} [details.status="COMPLETED"]
 * @param {Date|string} [details.createdAt]
 * @returns {Promise<{ filename: string, buffer: Buffer }>}
 */
function generateReceiptPdf({
  type = "DEBIT",
  transactionId,
  fromAccount,
  toAccount,
  amount,
  status = "COMPLETED",
  createdAt,
}) {
  return new Promise((resolve, reject) => {
    const isCredit = String(type).toUpperCase() === "CREDIT";
    const txRef = shortId(transactionId || "TXN001");
    const filename = `Ledger-${isCredit ? "Credit" : "Debit"}-Receipt-${txRef}.pdf`;

    const pageW = 320;
    const pageH = 470;
    const doc = new PDFDocument({
      size: [pageW, pageH],
      margin: 0,
      info: {
        Title: `Ledger. ${isCredit ? "Credit" : "Debit"} Receipt #${txRef}`,
        Author: "Backend Ledger",
      },
    });

    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve({ filename, buffer: Buffer.concat(chunks) }));
    doc.on("error", reject);

    // 1. Warm paper background
    doc.rect(0, 0, pageW, pageH).fill(COLORS.paper);

    // 2. Top status header ("Order complete" + green check + orange swoosh)
    const centerX = pageW / 2;
    doc.save();
    doc.fillColor(COLORS.okBg).strokeColor(COLORS.ok).lineWidth(1);
    doc.circle(centerX, 34, 15).fillAndStroke();
    doc.strokeColor(COLORS.ok).lineWidth(2).lineCap("round").lineJoin("round");
    doc.moveTo(centerX - 6, 34).lineTo(centerX - 1.5, 38.5).lineTo(centerX + 6.5, 29.5).stroke();
    doc.restore();

    // "Order complete"
    const orderStr = "Order";
    const completeStr = " complete";
    doc.font("Helvetica-Bold").fontSize(15);
    const wOrder = doc.widthOfString(orderStr);
    doc.font("Helvetica").fontSize(15);
    const wComplete = doc.widthOfString(completeStr);
    const titleX = centerX - (wOrder + wComplete) / 2;

    doc.font("Helvetica-Bold").fontSize(15).fillColor(COLORS.blue).text(orderStr, titleX, 58, { lineBreak: false });
    doc.font("Helvetica").fontSize(15).fillColor(COLORS.ink).text(completeStr, titleX + wOrder, 58, { lineBreak: false });

    // Orange hand-drawn underline swoosh under "Order"
    doc.save();
    doc.strokeColor(COLORS.orange).lineWidth(2).lineCap("round");
    doc.moveTo(titleX, 76).quadraticCurveTo(titleX + wOrder / 2, 72, titleX + wOrder, 75).stroke();
    doc.restore();

    doc.font("Helvetica").fontSize(9.5).fillColor(COLORS.text2).text(
      "Verified double-entry receipt",
      0,
      82,
      { width: pageW, align: "center" }
    );

    // 3. Printer slot mouth
    const slotX = 30;
    const slotW = pageW - 60;
    doc.roundedRect(slotX, 102, slotW, 11, 5.5).fill(COLORS.ink);

    // 4. White receipt card body
    const cardX = 40;
    const cardW = pageW - 80;
    const cardTop = 109;
    const cardH = 326;

    drawSawtoothEdge(doc, cardX, cardTop, cardW, 10, 6, true);
    doc.rect(cardX, cardTop + 6, cardW, cardH - 12).fill(COLORS.card);
    doc.save().strokeColor(COLORS.line).lineWidth(1);
    doc.moveTo(cardX, cardTop + 6).lineTo(cardX, cardTop + cardH - 6).stroke();
    doc.moveTo(cardX + cardW, cardTop + 6).lineTo(cardX + cardW, cardTop + cardH - 6).stroke();
    doc.restore();
    drawSawtoothEdge(doc, cardX, cardTop + cardH - 6, cardW, 10, 6, false);

    const padX = cardX + 16;
    const rightX = cardX + cardW - 16;
    let y = cardTop + 20;

    // Brand "Ledger."
    doc.font("Helvetica-Bold").fontSize(13);
    const ledgerW = doc.widthOfString("Ledger");
    const dotW = doc.widthOfString(".");
    const brandX = centerX - (ledgerW + dotW) / 2;
    doc.fillColor(COLORS.ink).text("Ledger", brandX, y, { lineBreak: false });
    doc.fillColor(COLORS.orange).text(".", brandX + ledgerW, y, { lineBreak: false });
    y += 17;

    doc.font("Courier").fontSize(8).fillColor(COLORS.text3).text(
      "GSTIN: 00XXXXX0000X0XX",
      cardX,
      y,
      { width: cardW, align: "center" }
    );
    y += 16;

    drawDashedDivider(doc, padX, rightX, y);
    y += 10;

    const kvRow = (label, value, valueColor = COLORS.ink, boldVal = false) => {
      doc.font("Courier").fontSize(8.5).fillColor(COLORS.text3).text(label, padX, y, { lineBreak: false });
      doc.font(boldVal ? "Courier-Bold" : "Courier").fontSize(8.5).fillColor(valueColor);
      const vw = doc.widthOfString(value);
      doc.text(value, rightX - vw, y, { lineBreak: false });
      y += 15;
    };

    kvRow("DATE (IST)", formatIST(createdAt));
    kvRow("ORDER ID", `#${txRef}`, COLORS.ink, true);
    kvRow("ROUTE", `#${shortId(fromAccount)} -> #${shortId(toAccount)}`);
    kvRow("STATUS", String(status).toUpperCase(), COLORS.ok, true);

    y += 2;
    drawDashedDivider(doc, padX, rightX, y);
    y += 10;

    // Line items
    doc.font("Courier").fontSize(9).fillColor(COLORS.ink).text(
      `Ledger ${isCredit ? "CREDIT" : "DEBIT"}`,
      padX,
      y,
      { lineBreak: false }
    );
    drawRupeeAmountRight(doc, amount, rightX, y, "Courier", 9, COLORS.ink);
    y += 15;

    doc.font("Courier").fontSize(8.5).fillColor(COLORS.text3).text(
      "Transfer Fee / Tax",
      padX,
      y,
      { lineBreak: false }
    );
    drawRupeeAmountRight(doc, 0, rightX, y, "Courier", 8.5, COLORS.text3);
    y += 17;

    drawDashedDivider(doc, padX, rightX, y);
    y += 10;

    // Total Paid / Credited
    doc.font("Courier-Bold").fontSize(11).fillColor(COLORS.blue).text(
      isCredit ? "Total Credited" : "Total Paid",
      padX,
      y,
      { lineBreak: false }
    );
    drawRupeeAmountRight(doc, amount, rightX, y, "Courier-Bold", 11, COLORS.blue);
    y += 22;

    drawDashedDivider(doc, padX, rightX, y);
    y += 12;

    // Barcode
    drawBarcode(doc, transactionId || txRef, centerX, y, 28);
    y += 33;
    doc.font("Courier").fontSize(8).fillColor(COLORS.text3).text(
      txRef,
      cardX,
      y,
      { width: cardW, align: "center" }
    );

    doc.end();
  });
}

module.exports = {
  generateReceiptPdf,
};

