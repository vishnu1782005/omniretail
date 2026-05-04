const router = require('express').Router();
const ctrl = require('../controllers/vendorController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/', protect, ctrl.getAll);
router.post('/', protect, requireRole('admin', 'super_admin'), ctrl.create);
router.put('/:id', protect, requireRole('admin', 'super_admin'), ctrl.update);
router.get('/:id/pos', protect, ctrl.getPOs);
router.get('/pos/all', protect, ctrl.getAllPOs);
router.post('/pos', protect, requireRole('admin', 'super_admin', 'store_manager'), ctrl.createPO);
router.put('/pos/:id/receive', protect, requireRole('admin', 'super_admin', 'warehouse_staff'), ctrl.receivePO);

module.exports = router;
