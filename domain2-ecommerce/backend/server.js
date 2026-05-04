require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const ioClient = require('socket.io-client');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5174', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/customers', require('./routes/customers'));
app.use('/api/products',  require('./routes/products'));
app.use('/api/cart',      require('./routes/cart'));
app.use('/api/orders',    require('./routes/orders'));
app.use('/api/analytics', require('./routes/analytics'));
app.get('/api/health', (_, res) => res.json({ status: 'ok', domain: 'E-Commerce', time: new Date() }));
app.use((err, req, res, next) => res.status(500).json({ success: false, message: 'Server error' }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5174', credentials: true } });

io.on('connection', (socket) => {
  console.log('E-commerce client connected');
  socket.on('disconnect', () => console.log('E-commerce client disconnected'));
});

const domain1Url = process.env.DOMAIN1_URL || 'http://localhost:5001';
const domain1Socket = ioClient(domain1Url, { transports: ['websocket'], reconnection: true });

domain1Socket.on('connect', () => console.log('Connected to Domain1 WebSocket at', domain1Url));
domain1Socket.on('connect_error', (err) => console.error('Domain1 Socket connect error', err.message));

domain1Socket.on('disconnect', () => console.log('Disconnected from Domain1 WebSocket'));

app.locals.io = io;
app.locals.domain1Socket = domain1Socket;

const PORT = process.env.PORT || 5002;
server.listen(PORT, () => console.log(`Domain 2 (E-Commerce) backend running on port ${PORT}`));
