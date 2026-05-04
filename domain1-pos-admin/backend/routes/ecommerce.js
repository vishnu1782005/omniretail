const express = require('express');
const axios = require('axios');
const router = express.Router();

router.get('/orders', async (req, res) => {
  try {
    const response = await axios.get(`${process.env.ECOMMERCE_URL || 'http://localhost:5002'}/api/orders/all`);
    res.json(response.data);
  } catch (err) {
    console.error('Ecommerce orders fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Unable to fetch e-commerce orders' });
  }
});

router.get('/analytics', async (req, res) => {
  try {
    const response = await axios.get(`${process.env.ECOMMERCE_URL || 'http://localhost:5002'}/api/analytics/behavior`);
    res.json(response.data);
  } catch (err) {
    console.error('Ecommerce analytics fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Unable to fetch e-commerce analytics' });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const response = await axios.put(`${process.env.ECOMMERCE_URL || 'http://localhost:5002'}/api/orders/${req.params.id}/status`, req.body);
    res.json(response.data);
  } catch (err) {
    console.error('Ecommerce order update error:', err.message);
    res.status(500).json({ success: false, message: 'Unable to update e-commerce order status' });
  }
});

module.exports = router;
