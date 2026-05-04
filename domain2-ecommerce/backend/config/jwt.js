const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'ecom_secret_2024';
const signToken = (payload) => jwt.sign(payload, SECRET, { expiresIn: '7d' });
const verifyToken = (token) => jwt.verify(token, SECRET);
module.exports = { signToken, verifyToken };
