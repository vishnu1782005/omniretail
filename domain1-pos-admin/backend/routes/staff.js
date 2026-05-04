const router = require('express').Router();
const ctrl = require('../controllers/staffController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/', protect, requireRole('admin', 'super_admin'), ctrl.getAll);
router.post('/', protect, requireRole('admin', 'super_admin'), ctrl.create);
router.put('/:id', protect, requireRole('admin', 'super_admin'), ctrl.update);
router.put('/:id/toggle', protect, requireRole('admin', 'super_admin'), ctrl.toggleActive);

module.exports = router;
