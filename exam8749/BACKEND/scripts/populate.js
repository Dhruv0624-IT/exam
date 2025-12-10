require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../db');
const User = require('../models/User');
const Recipe = require('../models/Recipe');

async function seed() {
  await connectDB();

  // clean
  await User.deleteMany({});
  await Recipe.deleteMany({});

  // create users (hash passwords explicitly)
  const bcrypt = require('bcrypt');
  const SALT_ROUNDS = 10;
  const adminPass = await bcrypt.hash('adminpass', SALT_ROUNDS);
  const alicePass = await bcrypt.hash('alicepass', SALT_ROUNDS);
  const bobPass = await bcrypt.hash('bobpass', SALT_ROUNDS);

  // Insert directly to avoid mongoose pre-save hooks
  await User.collection.insertMany([
    { username: 'admin', password: adminPass, role: 'admin', recipes: [] },
    { username: 'alice', password: alicePass, role: 'user', recipes: [] },
    { username: 'bob', password: bobPass, role: 'user', recipes: [] }
  ]);

  const recipes = [
    {
      title: 'Classic Spaghetti Carbonara',
      description: 'Creamy, comforting Italian pasta.',
      ingredients: ['spaghetti','eggs','parmesan','pancetta','pepper'],
      instructions: 'Cook pasta. Fry pancetta. Mix eggs+cheese. Combine off-heat.',
      author: alice._id,
      cuisine: 'Italian',
      prepTime: 10,
      cookTime: 15
    },
    {
      title: 'Shakshuka',
      description: 'Poached eggs in spicy tomato sauce.',
      ingredients: ['eggs','tomato','onion','pepper','cumin','paprika'],
      instructions: 'Sauté vegetables, add tomatoes and spices, simmer, add eggs and poach.',
      author: bob._id,
      cuisine: 'Middle Eastern',
      prepTime: 12,
      cookTime: 20
    }
  ];

  for (const r of recipes) {
    const recipe = new Recipe(r);
    await recipe.save();
    await User.findByIdAndUpdate(r.author, { $push: { recipes: recipe._id } });
  }

  console.log('Seed complete. Users:');
  console.log('- admin / adminpass');
  console.log('- alice / alicepass');
  console.log('- bob / bobpass');

  mongoose.connection.close();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
