const Comment = require('../models/Comment');
const Recipe = require('../models/Recipe');

exports.create = async (req, res) => {
  try {
    const recipeId = req.params.id;
    const { content } = req.body;
    if (!content || !content.trim()) return res.redirect(`/recipes/${recipeId}`);
    const comment = new Comment({ author: req.user.id, recipe: recipeId, content: content.trim() });
    await comment.save();
    await Recipe.findByIdAndUpdate(recipeId, { $push: { comments: comment._id } });
    res.redirect(`/recipes/${recipeId}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};
