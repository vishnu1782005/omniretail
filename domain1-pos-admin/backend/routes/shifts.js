const router = require('express').Router();
const ctrl = require('../controllers/shiftController');
const { protect } = require('../middleware/auth');

router.post('/open', protect, ctrl.openShift);
router.post('/close', protect, ctrl.closeShift);
router.get('/active', protect, ctrl.getActiveShifts);
router.get('/my', protect, ctrl.getMyShift);

module.exports = router;
