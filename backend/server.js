

require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const authRoutes     = require('./routes/authRoutes');
const productRoutes  = require('./routes/productRoutes');
const incomingRoutes = require('./routes/incomingRoutes');
const outgoingRoutes = require('./routes/outgoingRoutes');
const reportRoutes   = require('./routes/reportRoutes');

const app = express();
app.use(cors());

app.use(express.json());
app.use('/api/auth',     authRoutes);     
app.use('/api/products', productRoutes);  
app.use('/api/incoming', incomingRoutes);  
app.use('/api/outgoing', outgoingRoutes);  
app.use('/api/reports',  reportRoutes);    

app.get('/', (req, res) => {
  res.json({ message: 'Inventory Management API is running.' });
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
