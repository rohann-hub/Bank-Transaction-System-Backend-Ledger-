const { pool } = require("../config/db");

function mapTransaction(row) {
  if (!row) return null;
  return {
    _id: row.id,
    fromAccount: row.from_account,
    toAccount: row.to_account,
    status: row.status,
    amount: Number(row.amount),
    idempotencyKey: row.idempotency_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function findByIdempotencyKey(idempotencyKey) {
  const { rows } = await pool.query(
    "SELECT * FROM transactions WHERE idempotency_key = $1 LIMIT 1",
    [idempotencyKey]
  );
  return mapTransaction(rows[0]);
}

async function create({ fromAccount, toAccount, amount, idempotencyKey, status = "PENDING" }, client = pool) {
  const { rows } = await client.query(
    `INSERT INTO transactions (from_account, to_account, amount, idempotency_key, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [fromAccount, toAccount, amount, idempotencyKey, status]
  );
  return mapTransaction(rows[0]);
}

async function updateStatus(id, status, client = pool) {
  const { rows } = await client.query(
    `UPDATE transactions
     SET status = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, status]
  );
  return mapTransaction(rows[0]);
}

module.exports = {
  findByIdempotencyKey,
  create,
  updateStatus,
};
