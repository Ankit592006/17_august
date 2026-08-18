const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Mongoose schema definition for the User model
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please tell us your name.'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide your email address.'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Please provide a password.'],
      minlength: 8,
      select: false // Ensures password is not returned in standard queries (protecting security)
    }
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt fields
    versionKey: false // Exclude the __v Mongoose version key from JSON outputs
  }
);

/**
 * Pre-save document middleware to hash the password before saving it to the database
 */
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next();
  }

  // Hash the password using bcrypt with a salt factor of 12 (standard for production security)
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

/**
 * Instance method to verify if a candidate password matches the user's stored password hash
 * 
 * @param {string} candidatePassword - Plaintext password input
 * @param {string} userPassword - Hashed password from the database
 * @returns {Promise<boolean>} True if match, false otherwise
 */
userSchema.methods.comparePassword = async function (candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
