import Farmer from '../models/Farmer.js';

const ALLOWED_LANGUAGES = ['English', 'Marathi'];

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

function formatFarmerProfile(doc) {
  return {
    id: doc._id,
    fullName: doc.fullName,
    mobileNumber: doc.mobileNumber,
    email: doc.email || null,
    state: doc.state,
    district: doc.district,
    village: doc.village,
    preferredLanguage: doc.preferredLanguage || 'English',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

/**
 * @desc    Retrieve the authenticated farmer's profile
 * @route   GET /api/farmers/profile
 * @access  Private
 */
export const getFarmerProfile = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.farmer._id).select('-password -__v');
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      farmer: formatFarmerProfile(farmer),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update the authenticated farmer's profile and language preference
 * @route   PUT /api/farmers/profile
 * @access  Private
 */
export const updateFarmerProfile = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.farmer._id).select('-password -__v');
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer profile not found.',
      });
    }

    const {
      fullName,
      mobileNumber,
      state,
      district,
      village,
      preferredLanguage,
    } = req.body || {};

    if (fullName !== undefined) {
      const trimmed = String(fullName).trim();
      if (trimmed.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters.',
        });
      }
      farmer.fullName = trimmed;
    }

    if (mobileNumber !== undefined) {
      const normalized = normalizeMobile(String(mobileNumber));
      if (!/^[6-9]\d{9}$/.test(normalized)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid 10-digit Indian mobile number.',
        });
      }

      if (normalized !== farmer.mobileNumber) {
        const duplicate = await Farmer.findOne({
          mobileNumber: normalized,
          _id: { $ne: farmer._id },
        });
        if (duplicate) {
          return res.status(409).json({
            success: false,
            message: 'Another farmer account already uses this mobile number.',
          });
        }
        farmer.mobileNumber = normalized;
      }
    }

    if (state !== undefined) {
      const trimmed = String(state).trim();
      if (!trimmed) {
        return res.status(400).json({
          success: false,
          message: 'State is required.',
        });
      }
      farmer.state = trimmed;
    }

    if (district !== undefined) {
      const trimmed = String(district).trim();
      if (!trimmed) {
        return res.status(400).json({
          success: false,
          message: 'District is required.',
        });
      }
      farmer.district = trimmed;
    }

    if (village !== undefined) {
      const trimmed = String(village).trim();
      if (!trimmed) {
        return res.status(400).json({
          success: false,
          message: 'Village is required.',
        });
      }
      farmer.village = trimmed;
    }

    if (preferredLanguage !== undefined) {
      const trimmed = String(preferredLanguage).trim();
      if (!ALLOWED_LANGUAGES.includes(trimmed)) {
        return res.status(400).json({
          success: false,
          message: 'Preferred language must be English or Marathi.',
        });
      }
      farmer.preferredLanguage = trimmed;
    }

    await farmer.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      farmer: formatFarmerProfile(farmer),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage =
        Object.values(error.errors)[0]?.message || 'Invalid profile data.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Another farmer account already uses this mobile number.',
      });
    }
    return next(error);
  }
};
