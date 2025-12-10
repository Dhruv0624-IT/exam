const Recipe = require('../models/Recipe');
const User = require('../models/User');

exports.listAll = async (req, res) => {
  try {
    const recipes = await Recipe.find().populate('author', 'username');
    res.render('recipeList', { recipes });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.listUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const recipes = await Recipe.find({ author: userId });
    res.render('myRecipes', { recipes });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.showForm = (req, res) => {
  res.render('recipeForm');
};

exports.create = async (req, res) => {
  try {
    const { title, description, ingredients, instructions, cuisine, prepTime, cookTime } = req.body;
    const author = req.user.id;
    const ingr = typeof ingredients === 'string' ? ingredients.split(',').map(i => i.trim()) : ingredients || [];
    const recipe = new Recipe({ title, description, ingredients: ingr, instructions, cuisine, prepTime, cookTime, author });
    await recipe.save();
    // add to user's recipes
    await User.findByIdAndUpdate(author, { $push: { recipes: recipe._id } });
    res.redirect('/recipes/mine');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.view = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate('author', 'username').populate({ path: 'comments', populate: { path: 'author', select: 'username' } });
    if (!recipe) return res.status(404).send('Not found');
    res.render('recipeItem', { recipe });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.delete = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).send('Not found');
    // allow only author or admin
    if (req.user.role !== 'admin' && recipe.author.toString() !== req.user.id) return res.status(403).send('Forbidden');
    await recipe.remove();
    await User.findByIdAndUpdate(recipe.author, { $pull: { recipes: recipe._id } });
    res.redirect('back');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};
