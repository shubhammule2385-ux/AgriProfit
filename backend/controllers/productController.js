import mongoose from 'mongoose';
import Product from '../models/Product.js';

function formatProduct(doc) {
  return {
    id: doc._id,
    farmerId: doc.farmerId,
    cropName: doc.cropName,
    quantity: doc.quantity,
    unit: doc.unit,
    quality: doc.quality || null,
    harvestDate: doc.harvestDate || null,
    state: doc.state,
    district: doc.district,
    village: doc.village || null,
    expectedPrice: doc.expectedPrice ?? null,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function handleValidationError(error, res, next) {
  if (error.name === 'ValidationError') {
    const firstMessage =
      Object.values(error.errors)[0]?.message || 'Invalid product data.';
    return res.status(400).json({
      success: false,
      message: firstMessage,
    });
  }
  return next(error);
}

/**
 * @desc    Add a new product for the authenticated farmer
 * @route   POST /api/products
 * @access  Private
 */
export const createProduct = async (req, res, next) => {
  try {
    const {
      cropName,
      quantity,
      unit,
      quality,
      harvestDate,
      state,
      district,
      village,
      expectedPrice,
      status,
    } = req.body || {};

    if (
      !cropName?.trim() ||
      quantity === undefined ||
      quantity === null ||
      quantity === '' ||
      !state?.trim() ||
      !district?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide cropName, quantity, state, and district.',
      });
    }

    const numericQty = Number(quantity);
    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a number greater than 0.',
      });
    }

    const payload = {
      farmerId: req.farmer._id,
      cropName: cropName.trim(),
      quantity: numericQty,
      state: state.trim(),
      district: district.trim(),
    };

    if (unit?.trim()) payload.unit = unit.trim();
    if (quality?.trim()) payload.quality = quality.trim();
    if (harvestDate) payload.harvestDate = harvestDate;
    if (village?.trim()) payload.village = village.trim();
    if (expectedPrice !== undefined && expectedPrice !== null && expectedPrice !== '') {
      payload.expectedPrice = Number(expectedPrice);
    }
    if (status?.trim()) payload.status = status.trim();

    const product = await Product.create(payload);

    return res.status(201).json({
      success: true,
      message: 'Product added successfully',
      product: formatProduct(product),
    });
  } catch (error) {
    return handleValidationError(error, res, next);
  }
};

/**
 * @desc    Retrieve all products belonging to the logged-in farmer
 * @route   GET /api/products/my-products
 * @access  Private
 */
export const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ farmerId: req.farmer._id })
      .sort({ createdAt: -1 })
      .select('-__v');

    return res.status(200).json({
      success: true,
      count: products.length,
      products: products.map(formatProduct),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Retrieve a single product belonging to the logged-in farmer
 * @route   GET /api/products/:id
 * @access  Private
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findById(id).select('-__v');
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.farmerId.toString() !== req.farmer._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this product.',
      });
    }

    return res.status(200).json({
      success: true,
      product: formatProduct(product),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update a product belonging to the logged-in farmer
 * @route   PUT /api/products/:id
 * @access  Private
 */
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.farmerId.toString() !== req.farmer._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this product.',
      });
    }

    const allowedFields = [
      'cropName',
      'quantity',
      'unit',
      'quality',
      'harvestDate',
      'state',
      'district',
      'village',
      'expectedPrice',
      'status',
    ];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
        product[field] = req.body[field];
      }
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product: formatProduct(product),
    });
  } catch (error) {
    return handleValidationError(error, res, next);
  }
};

/**
 * @desc    Delete a product belonging to the logged-in farmer
 * @route   DELETE /api/products/:id
 * @access  Private
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.farmerId.toString() !== req.farmer._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this product.',
      });
    }

    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};
