
const express = require('express');
const bcrypt  = require('bcrypt');
const jwt     = require('jsonwebtoken');
const db      = require('../config/db');

const router = express.Router();
router.post('/register', async (req, res) => {
  const { username, password } = req.body;


  if (!username || !password)
    return res.status(400).json({ message: 'Username and password are required.' });

  try {
    
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      'INSERT INTO inventory_manager (username, password) VALUES (?, ?)',
      [username, hashedPassword]
    );

    res.status(201).json({ message: 'Account created successfully.' });
  } catch (err) {

    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Username already exists.' });

    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ message: 'Username and password are required.' });

  try {
  
    const [rows] = await db.query(
      'SELECT * FROM inventory_manager WHERE username = ?',
      [username]
    );

    if (rows.length === 0)
      return res.status(401).json({ message: 'Invalid username or password.' });

    const user = rows[0];

  
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch)
      return res.status(401).json({ message: 'Invalid username or password.' });

   
    const token = jwt.sign(
      { id: user.inventorymanagerid, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      message: 'Login successful.',
      token,
      username: user.username,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
