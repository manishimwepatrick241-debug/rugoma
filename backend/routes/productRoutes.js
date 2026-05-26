
const express  = require('express');
const db       = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();


router.use(authMiddleware);


router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products ORDER BY productcode');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM products WHERE productcode = ?',
      [req.params.code]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'Product not found.' });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});


router.post('/', async (req, res) => {
  const { productcode, productname } = req.body;

  if (!productcode || !productname)
    return res.status(400).json({ message: 'productcode and productname are required.' });

  try {
    await db.query(
      'INSERT INTO products (productcode, productname) VALUES (?, ?)',
      [productcode, productname]
    );
    res.status(201).json({ message: 'Product created successfully.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Product code already exists.' });

    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});


router.put('/:code', async (req, res) => {
  const { productname } = req.body;

  if (!productname)
    return res.status(400).json({ message: 'productname is required.' });

  try {
    const [result] = await db.query(
      'UPDATE products SET productname = ? WHERE productcode = ?',
      [productname, req.params.code]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Product not found.' });

    res.json({ message: 'Product updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

router.delete('/:code', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM products WHERE productcode = ?',
      [req.params.code]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Product not found.' });

    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
  
    if (err.code === 'ER_ROW_IS_REFERENCED_2')
      return res.status(409).json({ message: 'Cannot delete: product has transactions.' });

    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
