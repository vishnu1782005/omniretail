const router = require('express').Router();
const ctrl = require('../controllers/customerController');
const { protect } = require('../middleware/auth');

router.post('/register',          ctrl.register);
router.post('/login',             ctrl.login);
router.get('/me',          protect, ctrl.getMe);
router.put('/me',          protect, ctrl.updateProfile);
router.post('/address',    protect, ctrl.addAddress);
router.delete('/address/:addrId', protect, ctrl.removeAddress);
router.post('/wishlist/:productId', protect, ctrl.toggleWishlist);
module.exports = router;
