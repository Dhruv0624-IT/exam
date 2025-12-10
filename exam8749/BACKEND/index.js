require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const connectDB = require('./db');

connectDB();

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());

const { attachUser } = require('./middleware/authMiddleware');
app.use(attachUser);
app.use((req, res, proceed) => {
  res.locals.user = req.user || null;
  if (typeof proceed === 'function') {
    proceed();
  }
});

app.use('/auth', require('./routes/auth'));
app.use('/recipes', require('./routes/recipes'));
app.use(require('./routes/comments'));

app.get('/', async (req, res) => {
  // render recipe list homepage
  const Recipe = require('./models/Recipe');
  try {
    const recipes = await Recipe.find().populate('author', 'username').limit(50);
    res.render('recipeList', { recipes });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
