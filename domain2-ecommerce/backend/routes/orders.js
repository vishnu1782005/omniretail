const router = require('express').Router();
const ctrl = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.post('/',                   protect, ctrl.placeOrder);
router.get('/',                    protect, ctrl.getMyOrders);
router.get('/all',                 ctrl.getAllOrders);
router.get('/:orderId',            protect, ctrl.getOrder);
router.post('/:orderId/cancel',    protect, ctrl.cancelOrder);
router.post('/:orderId/return',    protect, ctrl.requestReturn);
router.put('/:id/status',          ctrl.updateOrderStatus);
module.exports = router;
