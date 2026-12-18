import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * Normalizes an Indian mobile number to its 10-digit form
 * by stripping spaces, dashes, parentheses, and a leading +91/91/0.
 */
function normalizeMobileNumber(value) {
  if (typeof value !== 'string') return value;
  let digits = value.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) {
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }
  return digits;
}

/**
 * Normalizes an optional email address: trims, lowercases, and converts
 * empty strings to undefined so sparse unique indexing ignores omitted emails.
 */
function normalizeEmail(value) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : undefined;
}

const farmerSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      set: normalizeMobileNumber,
      validate: {
        validator: (v) => /^[6-9]\d{9}$/.test(v),
        message: 'Please enter a valid 10-digit Indian mobile number',
      },
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      set: normalizeEmail,
      validate: {
        validator: (v) =>
          v === undefined || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: 'Please enter a valid email address',
      },
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
    },
    village: {
      type: String,
      required: [true, 'Village is required'],
      trim: true,
    },
    preferredLanguage: {
      type: String,
      default: 'English',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving whenever it is created or modified
farmerSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare candidate password with the stored hashed password
farmerSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const Farmer = mongoose.model('Farmer', farmerSchema);

export default Farmer;
