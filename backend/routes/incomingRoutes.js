
const express        = require('express');
const db             = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT i.*, p.productname
      FROM incomingproducts i
      JOIN products p ON i.productcode = p.productcode
      ORDER BY i.datetime DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT i.*, p.productname
       FROM incomingproducts i
       JOIN products p ON i.productcode = p.productcode
       WHERE i.incomingid = ?`,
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
      `INSERT INTO incomingproducts
         (productcode, datetime, quantity, unityprice, totalprice)
       VALUES (?, ?, ?, ?, ?)`,
      [productcode, datetime, quantity, unityprice, totalprice]
    );
    res.status(201).json({ message: 'Incoming record created.', totalprice });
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
      `UPDATE incomingproducts
       SET productcode=?, datetime=?, quantity=?, unityprice=?, totalprice=?
       WHERE incomingid=?`,
      [productcode, datetime, quantity, unityprice, totalprice, req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Record not found.' });

    res.json({ message: 'Incoming record updated.', totalprice });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM incomingproducts WHERE incomingid = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Record not found.' });

    res.json({ message: 'Incoming record deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
