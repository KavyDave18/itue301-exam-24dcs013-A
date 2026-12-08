const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false
    },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      default: 'customer'
    }
  },
  { timestamps: true, collection: 'Customer' }
);

module.exports = mongoose.model('Customer', customerSchema);
