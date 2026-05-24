require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/products',    require('./routes/products'));
app.use('/api/transactions',require('./routes/transactions'));
app.use('/api/shifts',      require('./routes/shifts'));
app.use('/api/inventory',   require('./routes/inventory'));
app.use('/api/promotions',  require('./routes/promotions'));
app.use('/api/vendors',     require('./routes/vendors'));
app.use('/api/staff',       require('./routes/staff'));
app.use('/api/ecommerce',   require('./routes/ecommerce'));
app.use('/api/meta-ads',   require('./routes/metaAds'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', domain: 'POS & Admin', time: new Date() }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true } });

io.on('connection', (socket) => {
  console.log('POS client connected');

  socket.on('ecom-activity', (evt) => {
    console.log('Received ecom activity:', evt);
    io.emit('ecom-activity', evt);
  });

  socket.on('disconnect', () => console.log('POS client disconnected'));
});

app.locals.io = io;

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Domain 1 (POS & Admin) backend running on port ${PORT}`));
