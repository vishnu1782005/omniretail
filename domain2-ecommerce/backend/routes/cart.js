const router = require('express').Router();
const ctrl = require('../controllers/cartController');
const { optionalAuth } = require('../middleware/auth');

router.use(optionalAuth);
router.get('/',           ctrl.getCart);
router.post('/items',     ctrl.addItem);
router.put('/items',      ctrl.updateItem);
router.delete('/items/:sku', ctrl.removeItem);
router.delete('/',        ctrl.clearCart);
module.exports = router;
