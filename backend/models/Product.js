// [kiran] Product Schema database definition with weight-based options
import mongoose from 'mongoose';

const weightOptionSchema = new mongoose.Schema({
  label: {
    type: String,
    required: true // e.g. "250g", "500g", "1kg"
  },
  price: {
    type: Number,
    required: true // Absolute price for this weight variant
  }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String, // Can store base64 string or public assets path (e.g., "/images/chef_special.jpeg")
    required: true
  },
  basePrice: {
    type: Number,
    required: true // Fallback base price
  },
  weightOptions: {
    type: [weightOptionSchema],
    default: []
  },
  inStock: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Product = mongoose.model('Product', productSchema);
export default Product;
