const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authController = require('../controllers/authController');

//New route for product category with aggregate pipeline
router
  .route('/product-category')
  .get(productController.getProductCategoryStats);

// ALIASING — Top 3 cheapest products
router
  .route('/top-3-cheapest')
  .get(productController.cheapestProducts, productController.getAllProducts);

router
  .route('/')
  .get(authController.protect, productController.getAllProducts)
  .post(productController.createProduct);

router
  .route('/:id')
  .get(productController.getProduct)
  .patch(productController.updateProduct)
  .delete(authController.protect, authController.restrictTo('admin'), productController.deleteProduct);

module.exports = router;