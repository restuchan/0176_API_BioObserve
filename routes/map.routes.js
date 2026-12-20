const router = require('express').Router();
const m = require('../controllers/map.controller');
const { verifyToken } = require('../middleware/auth');

router.get('/points', verifyToken, m.points);

module.exports = router;
