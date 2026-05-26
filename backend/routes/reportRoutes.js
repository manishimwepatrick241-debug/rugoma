

const express        = require('express');
const db             = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware);

// ── PRODUCTS REPORT ───────────────────────────────────────────
router.get('/products', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products ORDER BY productcode');
    res.json({ report: 'Products Report', data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.get('/incoming', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT i.*, p.productname
      FROM incomingproducts i
      JOIN products p ON i.productcode = p.productcode
      ORDER BY i.datetime DESC
    `);


    const grandTotal = rows.reduce((sum, r) => sum + parseFloat(r.totalprice), 0);

    res.json({
      report: 'Incoming Products Report',
      data: rows,
      grandTotal: grandTotal.toFixed(2),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.get('/outgoing', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*, p.productname
      FROM outgoingproducts o
      JOIN products p ON o.productcode = p.productcode
      ORDER BY o.datetime DESC
    `);

    const grandTotal = rows.reduce((sum, r) => sum + parseFloat(r.totalprice), 0);

    res.json({
      report: 'Outgoing Products Report',
      data: rows,
      grandTotal: grandTotal.toFixed(2),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});
router.get('/inventory-status', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        p.productcode,
        p.productname,
        COALESCE(SUM(i.quantity), 0)    AS total_in,
        COALESCE(SUM(o.quantity), 0)    AS total_out,
        COALESCE(SUM(i.quantity), 0)
          - COALESCE(SUM(o.quantity), 0) AS available_stock,
        COALESCE(SUM(i.totalprice), 0)  AS total_value_in,
        COALESCE(SUM(o.totalprice), 0)  AS total_value_out
      FROM products p
      LEFT JOIN incomingproducts i ON p.productcode = i.productcode
      LEFT JOIN outgoingproducts o ON p.productcode = o.productcode
      GROUP BY p.productcode, p.productname
      ORDER BY p.productcode
    `);

    res.json({ report: 'Inventory Status Report', data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
