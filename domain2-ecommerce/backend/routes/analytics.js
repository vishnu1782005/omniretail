const router = require('express').Router();
const ctrl = require('../controllers/orderController');

router.get('/behavior', ctrl.getAnalytics);

module.exports = router;
