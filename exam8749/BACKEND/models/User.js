const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;
const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    recipes: [{ type: Schema.Types.ObjectId, ref: 'Recipe' }]
  },
  { timestamps: true }
);

UserSchema.pre("save", function (proceed) {
  if (typeof proceed !== 'function') {
    console.error('Mongoose proceed function is not available');
    return;
  }
  
  if (!this.isModified("password")) {
    proceed();
    return;
  }

  const self = this;
  bcrypt.genSalt(SALT_ROUNDS)
    .then(salt => {
      return bcrypt.hash(self.password, salt);
    })
    .then(hash => {
      self.password = hash;
      proceed();
    })
    .catch(err => {
      proceed(err);
    });
});


UserSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
