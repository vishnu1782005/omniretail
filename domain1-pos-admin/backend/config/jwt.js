const jwt = require('jsonwebtoken');

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || 'pos_secret_key_2024', { expiresIn: '12h' });

const verifyToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET || 'pos_secret_key_2024');

module.exports = { signToken, verifyToken };
