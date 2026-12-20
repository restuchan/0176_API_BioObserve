const router = require('express').Router();
const p = require('../controllers/photo.controller');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.get('/', p.listAll);
router.put('/:id', p.update);
router.delete('/:id', p.remove);

module.exports = router;
