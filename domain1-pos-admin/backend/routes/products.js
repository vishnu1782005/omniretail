const router = require('express').Router();
const ctrl = require('../controllers/productController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/', protect, ctrl.getAll);
router.get('/barcode/:barcode', protect, ctrl.searchByBarcode);
router.get('/:id', protect, ctrl.getOne);
router.post('/', protect, requireRole('admin', 'super_admin'), ctrl.create);
router.put('/:id', protect, requireRole('admin', 'super_admin', 'store_manager'), ctrl.update);
router.delete('/:id', protect, requireRole('admin', 'super_admin'), ctrl.remove);

module.exports = router;
