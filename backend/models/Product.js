import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: [true, 'Farmer ID is required'],
      index: true,
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
      minlength: [2, 'Crop name must be at least 2 characters'],
      maxlength: [100, 'Crop name cannot exceed 100 characters'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.01, 'Quantity must be greater than 0'],
    },
    unit: {
      type: String,
      default: 'quintal',
      trim: true,
    },
    quality: {
      type: String,
      trim: true,
    },
    harvestDate: {
      type: Date,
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
      trim: true,
    },
    expectedPrice: {
      type: Number,
      min: [0, 'Expected price cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['available', 'reserved', 'sold'],
        message: 'Status must be available, reserved, or sold',
      },
      default: 'available',
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;
