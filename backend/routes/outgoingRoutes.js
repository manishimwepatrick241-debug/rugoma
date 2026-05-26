
const express        = require('express');
const db             = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*, p.productname
      FROM outgoingproducts o
      JOIN products p ON o.productcode = p.productcode
      ORDER BY o.datetime DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT o.*, p.productname
       FROM outgoingproducts o
       JOIN products p ON o.productcode = p.productcode
       WHERE o.outgoingid = ?`,
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'Record not found.' });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { productcode, datetime, quantity, unityprice } = req.body;

  if (!productcode || !datetime || !quantity || !unityprice)
    return res.status(400).json({ message: 'All fields are required.' });

  const totalprice = quantity * unityprice;

  try {
    await db.query(
      `INSERT INTO outgoingproducts
         (productcode, datetime, quantity, unityprice, totalprice)
       VALUES (?, ?, ?, ?, ?)`,
      [productcode, datetime, quantity, unityprice, totalprice]
    );
    res.status(201).json({ message: 'Outgoing record created.', totalprice });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { productcode, datetime, quantity, unityprice } = req.body;

  if (!productcode || !datetime || !quantity || !unityprice)
    return res.status(400).json({ message: 'All fields are required.' });

  const totalprice = quantity * unityprice;

  try {
    const [result] = await db.query(
      `UPDATE outgoingproducts
       SET productcode=?, datetime=?, quantity=?, unityprice=?, totalprice=?
       WHERE outgoingid=?`,
      [productcode, datetime, quantity, unityprice, totalprice, req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Record not found.' });

    res.json({ message: 'Outgoing record updated.', totalprice });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM outgoingproducts WHERE outgoingid = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Record not found.' });

    res.json({ message: 'Outgoing record deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
