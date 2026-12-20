const router = require('express').Router();
const s = require('../controllers/species.controller');
const upload = require('../middleware/upload');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.get('/', s.list);
router.get('/:id', s.detail);
router.post('/', requireRole('admin'), upload.species.single('foto_referensi'), s.create);
router.put('/:id', requireRole('admin'), upload.species.single('foto_referensi'), s.update);
router.delete('/:id', requireRole('admin'), s.remove);

module.exports = router;
