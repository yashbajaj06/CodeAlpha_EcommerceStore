const express  = require('express');
const db       = require('../db');
const authMidd = require('../middleware/auth');
const router   = express.Router();

router.post('/', authMidd, (req, res) => {
  const { items } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'Cart is empty' });
  let total = 0;
  const enriched = items.map(item => {
    const p = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id);
    if (!p) throw new Error('Product not found');
    total += p.price * item.quantity;
    return { ...item, price: p.price };
  });
  const order = db.prepare('INSERT INTO orders (user_id, total) VALUES (?, ?)').run(req.user.id, total);
  const stmt  = db.prepare('INSERT INTO order_items (order_id,product_id,quantity,price) VALUES (?,?,?,?)');
  enriched.forEach(i => stmt.run(order.lastInsertRowid, i.product_id, i.quantity, i.price));
  res.json({ orderId: order.lastInsertRowid, total: total.toFixed(2), status: 'pending' });
});

router.get('/', authMidd, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  const result = orders.map(order => {
    const orderItems = db.prepare('SELECT oi.*, p.name, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?').all(order.id);
    return { ...order, items: orderItems };
  });
  res.json(result);
});

module.exports = router;
