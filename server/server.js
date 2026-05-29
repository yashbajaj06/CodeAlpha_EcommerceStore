require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { initDb } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

initDb().then(() => {
  const authRoutes    = require('./routes/auth');
  const productRoutes = require('./routes/products');
  const orderRoutes   = require('./routes/orders');

  app.use('/api/auth',     authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders',   orderRoutes);

  app.get('*', (req, res) =>
    res.sendFile(path.join(__dirname, '../public/index.html'))
  );

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`ShopAlpha running at http://localhost:${PORT}`));
}).catch(err => { console.error('DB init failed:', err); process.exit(1); });
