const mongoose = require("mongoose");
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "A product must have a name"],
    unique: true,
    trim: true,
    maxlength: [100, "A product name must have at most 100 characters"],
    minlength: [3, "A product name must have at least 3 characters"],
  },
  productSlug: String,
  price: { 
    type: Number, 
    required: [true, "A product must have a price"],
    min: [0, "Price must be a positive number"],
  },
  priceDiscount: {
    type: Number,
    validate: {
      validator: function(val) {
        return val < this.price;
      },
      message: 'Discount price ({VALUE}) should be below regular price'
    }
  },
  category: { 
    type: String, 
    required: [true, "A product must have a category"],
    trim: true,
    enum: {
      values: [
        "Filipino Classic",
        "Filipino Novel",
        "Filipino Poetry",
        "Filipino Business Book",
        "Self-Help",
        "Science & Technology",
        "History",
        "Children's Book",
        "Fantasy",
        "Mystery & Thriller",
      ],
      message: "Invalid category",
    },
  },
  description: { 
    type: String,
    trim: true,
    maxlength: [50, "The description should not exceed 50 characters"]
  },
  seller: { 
    type: String, 
    required: [true, "A product must have a seller"],
    trim: true,
  },
  ratingsAverage: {
    type: Number,
    default: 4.0,
    min: [1, "Rating must be at least 1.0"],
    max: [5, "Rating must be at most 5.0"],
  },
  stock: {
    type: Number,
    default: 0,
    min: [0, "Stock cannot be negative"],
  },
  postedDate: {
    type: Date,
    default: Date.now
  },
  premiumProducts: {
    type: Boolean,
    default: false
  },
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual Property
productSchema.virtual('daysPosted').get(function() {
  if (!this.postedDate) return 0;
  const currentDate = new Date();
  const timeDifference = currentDate - this.postedDate;
  return Math.floor(timeDifference / (1000 * 60 * 60 * 24));
});

// Document Middleware - FIXED for UPPERCASE
productSchema.pre('save', async function() {
  if (this.name) {
    // Convert to UPPERCASE and replace spaces with dashes
    this.productSlug = this.name.toUpperCase().split(' ').join('-');
  }
});

// Query Middleware
productSchema.pre('find', function() {
  this.where({ premiumProducts: { $ne: true } });
});

productSchema.pre('findOne', function() {
  this.where({ premiumProducts: { $ne: true } });
});

// Aggregate Middleware
productSchema.pre('aggregate', function() {
  this.pipeline().unshift({ $match: { premiumProducts: { $ne: true } } });
});

const Product = mongoose.model("Product", productSchema);
module.exports = Product;