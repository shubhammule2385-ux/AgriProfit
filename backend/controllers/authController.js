import jwt from 'jsonwebtoken';
import Farmer from '../models/Farmer.js';

function normalizeMobile(value) {
  if (typeof value !== 'string') return '';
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
 * @desc    Register a new farmer account
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerFarmer = async (req, res, next) => {
  try {
    const {
      fullName,
      mobileNumber,
      email,
      password,
      state,
      district,
      village,
      preferredLanguage,
    } = req.body || {};

    if (
      !fullName?.trim() ||
      !mobileNumber?.trim() ||
      !password ||
      !state?.trim() ||
      !district?.trim() ||
      !village?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide fullName, mobileNumber, password, state, district, and village.',
      });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const normalizedMobile = normalizeMobile(mobileNumber);
    if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit Indian mobile number.',
      });
    }

    const normalizedEmail =
      typeof email === 'string' && email.trim().length > 0
        ? email.trim().toLowerCase()
        : undefined;

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const existingMobile = await Farmer.findOne({
      mobileNumber: normalizedMobile,
    });
    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: 'A farmer with this mobile number is already registered.',
      });
    }

    if (normalizedEmail) {
      const existingEmail = await Farmer.findOne({ email: normalizedEmail });
      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: 'A farmer with this email address is already registered.',
        });
      }
    }

    const farmer = await Farmer.create({
      fullName: fullName.trim(),
      mobileNumber: normalizedMobile,
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      password,
      state: state.trim(),
      district: district.trim(),
      village: village.trim(),
      ...(preferredLanguage?.trim()
        ? { preferredLanguage: preferredLanguage.trim() }
        : {}),
    });

    return res.status(201).json({
      success: true,
      message: 'Farmer registered successfully',
      farmer: {
        id: farmer._id,
        fullName: farmer.fullName,
        mobileNumber: farmer.mobileNumber,
        email: farmer.email || null,
        state: farmer.state,
        district: farmer.district,
        village: farmer.village,
        preferredLanguage: farmer.preferredLanguage,
        createdAt: farmer.createdAt,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage =
        Object.values(error.errors)[0]?.message || 'Invalid registration data.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }

    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(409).json({
        success: false,
        message: `A farmer with this ${duplicateField} is already registered.`,
      });
    }

    return next(error);
  }
};

/**
 * @desc    Authenticate farmer via mobile number or email and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginFarmer = async (req, res, next) => {
  try {
    const { identifier, mobileNumber, email, password } = req.body || {};
    const rawLogin = (identifier ?? mobileNumber ?? email ?? '').toString().trim();

    if (!rawLogin || typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your mobile number or email and password.',
      });
    }

    const isEmail = rawLogin.includes('@');
    const query = isEmail
      ? { email: rawLogin.toLowerCase() }
      : { mobileNumber: normalizeMobile(rawLogin) };

    const farmer = await Farmer.findOne(query).select('+password');

    if (!farmer || !(await farmer.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const jwtSecret = process.env.JWT_SECRET?.trim();
    if (!jwtSecret) {
      return next(new Error('Server authentication configuration error'));
    }

    const token = jwt.sign({ id: farmer._id }, jwtSecret, {
      expiresIn: '7d',
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      farmer: {
        id: farmer._id,
        fullName: farmer.fullName,
        mobileNumber: farmer.mobileNumber,
        email: farmer.email || null,
        state: farmer.state,
        district: farmer.district,
        village: farmer.village,
        preferredLanguage: farmer.preferredLanguage,
      },
    });
  } catch (error) {
    return next(error);
  }
};
