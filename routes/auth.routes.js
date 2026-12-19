const router = require('express').Router();
const auth = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth');

router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/refresh', auth.refresh);
router.post('/logout', verifyToken, auth.logout);

module.exports = router;
