const router = require('express').Router();
const user = require('../controllers/user.controller');
const { verifyToken } = require('../middleware/auth');

router.get('/me', verifyToken, user.me);

module.exports = router;
