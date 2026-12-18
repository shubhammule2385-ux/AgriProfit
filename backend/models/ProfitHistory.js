import mongoose from 'mongoose';

const marketSnapshotSchema = new mongoose.Schema(
  {
    rank: { type: Number, required: true },
    isBest: { type: Boolean, default: false },
    state: { type: String, trim: true, default: '' },
    district: { type: String, trim: true, default: '' },
    market: { type: String, required: true, trim: true },
    commodity: { type: String, trim: true, default: '' },
    variety: { type: String, trim: true, default: '' },
    arrivalDate: { type: String, trim: true, default: '' },
    modalPrice: { type: Number, required: true },
    grossRevenue: { type: Number, required: true },
    transportCost: { type: Number, default: 0, min: 0 },
    transportMode: {
      type: String,
      enum: ['estimated', 'manual', null],
      default: null,
    },
    distanceKm: { type: Number, default: null, min: 0 },
    costPerKm: { type: Number, default: null, min: 0 },
    mandiCharges: { type: Number, default: 0, min: 0 },
    labourCharges: { type: Number, default: 0, min: 0 },
    otherCharges: { type: Number, default: 0, min: 0 },
    otherExpenses: { type: Number, default: 0, min: 0 },
    totalExpenses: { type: Number, default: 0, min: 0 },
    netProfit: { type: Number, required: true },
    profitPerQuintal: { type: Number, required: true },
  },
  { _id: false }
);

const profitHistorySchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: [true, 'Farmer ID is required'],
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity in quintals is required'],
      min: [0.01, 'Quantity must be greater than 0'],
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      default: 'AGMARKNET - data.gov.in',
    },
    analysisDate: {
      type: Date,
      default: Date.now,
    },
    marketDataLastFetched: {
      type: Date,
      default: null,
    },
    recommendedMarket: {
      type: marketSnapshotSchema,
      required: true,
    },
    differenceFromSecondBest: {
      type: Number,
      default: null,
    },
    markets: {
      type: [marketSnapshotSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one market snapshot is required',
      },
    },
  },
  {
    timestamps: true,
  }
);

const ProfitHistory = mongoose.model('ProfitHistory', profitHistorySchema);

export default ProfitHistory;
