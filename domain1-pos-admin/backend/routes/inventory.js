const router = require('express').Router();
const ctrl = require('../controllers/inventoryController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/low-stock', protect, ctrl.getLowStock);
router.get('/summary', protect, ctrl.getStockSummary);
router.post('/adjust', protect, requireRole('admin', 'super_admin', 'store_manager', 'warehouse_staff'), ctrl.adjustStock);
router.post('/transfer', protect, requireRole('admin', 'super_admin', 'store_manager', 'warehouse_staff'), ctrl.transferStock);

module.exports = router;
