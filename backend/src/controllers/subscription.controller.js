import { pool } from '../config/db.js';
import { isValidEmail, isValidStatus, toDateOnly } from '../middlewares/validation.js';

// GET /api/subscriptions
export const getAllSubscriptions = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT subscription_id, user_email, plan_name, start_date, end_date,
              monthly_cost, status, created_at, updated_at
       FROM subscriptions
       ORDER BY subscription_id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('getAllSubscriptions error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/subscriptions/:id
export const getSubscriptionById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid id' });
    }
    const [rows] = await pool.query(
      `SELECT subscription_id, user_email, plan_name, start_date, end_date,
              monthly_cost, status, created_at, updated_at
       FROM subscriptions
       WHERE subscription_id = ?`,
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('getSubscriptionById error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/subscriptions
export const createSubscription = async (req, res) => {
  try {
    const {
      user_email,
      plan_name,
      start_date,
      end_date,
      monthly_cost,
      status
    } = req.body;

    // Validation (as per requirements)
    if (!user_email || !isValidEmail(user_email)) {
      return res.status(400).json({ error: 'user_email is required and must be a valid email' });
    }
    if (!plan_name || typeof plan_name !== 'string') {
      return res.status(400).json({ error: 'plan_name is required' });
    }

    const start = toDateOnly(start_date);
    const end = toDateOnly(end_date);
    if (!start) return res.status(400).json({ error: 'start_date is required and must be a valid date' });
    if (!end) return res.status(400).json({ error: 'end_date is required and must be a valid date' });
    if (new Date(end) < new Date(start)) {
      return res.status(400).json({ error: 'end_date must be on or after start_date' });
    }

    const cost = Number(monthly_cost);
    if (!Number.isFinite(cost) || cost < 0) {
      return res.status(400).json({ error: 'monthly_cost must be a non-negative number' });
    }

    if (!status || !isValidStatus(status)) {
      return res.status(400).json({ error: "status must be one of 'Active', 'Expired', 'Cancelled'" });
    }

    const [result] = await pool.query(
      `INSERT INTO subscriptions
        (user_email, plan_name, start_date, end_date, monthly_cost, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_email, plan_name, start, end, cost, status]
    );

    const [inserted] = await pool.query(
      `SELECT * FROM subscriptions WHERE subscription_id = ?`,
      [result.insertId]
    );

    res.status(201).json(inserted[0]);
  } catch (err) {
    console.error('createSubscription error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/subscriptions/:id
export const updateSubscription = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    // Get existing row
    const [existingRows] = await pool.query(
      `SELECT * FROM subscriptions WHERE subscription_id = ?`,
      [id]
    );
    if (!existingRows.length) return res.status(404).json({ error: 'Not found' });
    const existing = existingRows[0];

    // Merge
    const email = req.body.user_email ?? existing.user_email;
    const plan = req.body.plan_name ?? existing.plan_name;
    const start = req.body.start_date ? toDateOnly(req.body.start_date) : existing.start_date;
    const end = req.body.end_date ? toDateOnly(req.body.end_date) : existing.end_date;
    const cost = (req.body.monthly_cost !== undefined)
      ? Number(req.body.monthly_cost)
      : Number(existing.monthly_cost);
    const st = req.body.status ?? existing.status;

    // Validate merged data
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'user_email must be valid' });
    }
    if (!plan || typeof plan !== 'string') {
      return res.status(400).json({ error: 'plan_name is required' });
    }
    if (!start || !end) {
      return res.status(400).json({ error: 'start_date and end_date are required' });
    }
    if (new Date(end) < new Date(start)) {
      return res.status(400).json({ error: 'end_date must be on or after start_date' });
    }
    if (!Number.isFinite(cost) || cost < 0) {
      return res.status(400).json({ error: 'monthly_cost must be non-negative' });
    }
    if (!isValidStatus(st)) {
      return res.status(400).json({ error: "status must be 'Active', 'Expired', or 'Cancelled'" });
    }

    await pool.query(
      `UPDATE subscriptions
       SET user_email = ?, plan_name = ?, start_date = ?, end_date = ?,
           monthly_cost = ?, status = ?
       WHERE subscription_id = ?`,
      [email, plan, start, end, cost, st, id]
    );

    const [updated] = await pool.query(
      `SELECT * FROM subscriptions WHERE subscription_id = ?`,
      [id]
    );

    res.json(updated[0]);
  } catch (err) {
    console.error('updateSubscription error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE /api/subscriptions/:id
export const deleteSubscription = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid id' });
    }
    const [result] = await pool.query(
      `DELETE FROM subscriptions WHERE subscription_id = ?`,
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('deleteSubscription error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
