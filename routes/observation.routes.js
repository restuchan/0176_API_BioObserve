const router = require('express').Router();
const o = require('../controllers/observation.controller');
const p = require('../controllers/photo.controller');
const upload = require('../middleware/upload');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.get('/', o.list);
router.post('/', requireRole('observer'), o.create);
router.get('/:id', o.detail);
router.put('/:id', requireRole('observer'), o.update);
router.delete('/:id', o.remove);
router.patch('/:id/validation', requireRole('admin'), o.validate);

// Foto pada satu observasi
router.get('/:id/photos', p.listByObservation);
router.post('/:id/photos', requireRole('observer'), upload.observation.array('foto', 5), p.create);

module.exports = router;
