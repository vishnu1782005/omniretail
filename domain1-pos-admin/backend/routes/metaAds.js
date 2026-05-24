const router = require('express').Router();
const ctrl = require('../controllers/metaAdsController');
const { protect } = require('../middleware/auth');

router.get('/auth-url',    protect, ctrl.getAuthUrl);
router.get('/callback',             ctrl.callback);   // Facebook redirects here — no JWT
router.get('/status',      protect, ctrl.getStatus);
router.get('/accounts',    protect, ctrl.getAdAccounts);
router.get('/campaigns',   protect, ctrl.getCampaigns);
router.get('/insights',    protect, ctrl.getInsights);
router.delete('/disconnect', protect, ctrl.disconnect);

module.exports = router;
