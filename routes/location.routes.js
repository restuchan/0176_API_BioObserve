const router = require('express').Router();
const l = require('../controllers/location.controller');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.get('/', l.list);
router.get('/:id', l.detail);
router.post('/', l.create);
router.put('/:id', requireRole('admin'), l.update);
router.delete('/:id', requireRole('admin'), l.remove);

module.exports = router;
