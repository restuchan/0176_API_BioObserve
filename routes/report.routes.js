const router = require('express').Router();
const r = require('../controllers/report.controller');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.get('/summary', r.summary);
router.get('/species-per-category', r.speciesPerCategory);
router.get('/observations-per-month', r.observationsPerMonth);
router.get('/top-species', r.topSpecies);

module.exports = router;
