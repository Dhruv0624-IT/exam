const express = require('express');
const router = express.Router();
const recipeCtrl = require('../controllers/recipeController');
const { ensureAuth } = require('../middleware/authMiddleware');

router.get('/', recipeCtrl.listAll);
router.get('/mine', ensureAuth, recipeCtrl.listUser);
router.get('/new', ensureAuth, recipeCtrl.showForm);
router.post('/new', ensureAuth, recipeCtrl.create);
router.get('/:id', recipeCtrl.view);
router.post('/:id/delete', ensureAuth, recipeCtrl.delete);

module.exports = router;
