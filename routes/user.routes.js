const router = require('express').Router();
const user = require('../controllers/user.controller');
const upload = require('../middleware/upload');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.get('/me', user.me);
router.put('/me', upload.profile.single('foto_profil'), user.updateMe);
router.get('/', requireRole('admin'), user.list);
router.put('/:id/role', requireRole('admin'), user.setRole);
router.delete('/:id', requireRole('admin'), user.remove);

module.exports = router;
