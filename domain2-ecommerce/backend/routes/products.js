const router = require('express').Router();
const ctrl = require('../controllers/productController');
const { protect } = require('../middleware/auth');

router.get('/',               ctrl.getAll);
router.get('/featured',       ctrl.getFeatured);
router.get('/categories',     ctrl.getCategories);
router.get('/:slug',          ctrl.getOne);
router.post('/:id/reviews', protect, ctrl.addReview);
router.put('/stock',          ctrl.updateStock);
module.exports = router;
