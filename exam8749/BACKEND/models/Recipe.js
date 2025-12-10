const mongoose = require('mongoose');
const { Schema } = mongoose;

const RecipeSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    ingredients: [{ type: String }],
    instructions: { type: String },
    images: [{ type: String }],
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    comments: [{ type: Schema.Types.ObjectId, ref: 'Comment' }],
    cuisine: { type: String },
    prepTime: { type: Number },
    cookTime: { type: Number }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recipe', RecipeSchema);
