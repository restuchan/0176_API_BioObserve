const router = require('express').Router();
const c = require('../controllers/category.controller');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.get('/', c.list);
router.get('/:id', c.detail);
router.post('/', requireRole('admin'), c.create);
router.put('/:id', requireRole('admin'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);

module.exports = router;
