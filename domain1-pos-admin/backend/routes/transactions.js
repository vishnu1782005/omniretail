const router = require('express').Router();
const ctrl = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

router.post('/', protect, ctrl.createTransaction);
router.get('/', protect, ctrl.getTransactions);
router.get('/dashboard/stats', protect, ctrl.getDashboardStats);

module.exports = router;
