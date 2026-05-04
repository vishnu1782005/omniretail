const router = require('express').Router();
const ctrl = require('../controllers/promotionController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/', protect, ctrl.getAll);
router.post('/', protect, requireRole('admin', 'super_admin'), ctrl.create);
router.put('/:id/toggle', protect, requireRole('admin', 'super_admin'), ctrl.toggle);
router.post('/validate', protect, ctrl.validate);

module.exports = router;
