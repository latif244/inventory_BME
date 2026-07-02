const asyncHandler = require("express-async-handler");
const Product = require("../model/productModel");
const logActivity = require("../utils/activityLogger");

// Create Product
const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, category, quantity, price, description, image } = req.body;

  // Validation
  if (!name || !category || !quantity || !price || !description) {
    res.status(400);
    throw new Error("Please fill in all fields");
  }

  const productData = {
    user: req.user.id,
    name,
    sku: sku || `BME-${Date.now()}`,
    category,
    quantity,
    price,
    description,
    image: image || {},
  };

  const product = await Product.create(productData);

  await logActivity(
    req.user.id,
    "CREATED",
    `Added new equipment: ${product.name} (SKU: ${product.sku}). Quantity: ${product.quantity}.`
  );

  res.status(201).json(product);
});

// Get all Products
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ user: req.user.id }).sort("-createdAt");
  res.status(200).json(products);
});

// Get single Product (req.product set by verifyProductOwnership middleware)
const getProduct = asyncHandler(async (req, res) => {
  res.status(200).json(req.product);
});

// Delete Product (req.product set by verifyProductOwnership middleware)
const deleteProduct = asyncHandler(async (req, res) => {
  const { sku, name } = req.product;

  await req.product.deleteOne();

  await logActivity(
    req.user.id,
    "DELETED",
    `Expunged equipment: ${name} (SKU: ${sku}) entirely from local database.`
  );

  res.status(200).json({ message: "Product deleted." });
});

// Update Product (req.product set by verifyProductOwnership middleware)
const updateProduct = asyncHandler(async (req, res) => {
  const { name, category, quantity, price, description, image } = req.body;

  const updatedProduct = await Product.findByIdAndUpdate(
    { _id: req.params.id },
    {
      name,
      category,
      quantity,
      price,
      description,
      image,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  await logActivity(
    req.user.id,
    "UPDATED",
    `Modified physical constraints for: ${updatedProduct.name} (SKU: ${updatedProduct.sku}).`
  );

  res.status(200).json(updatedProduct);
});

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  deleteProduct,
  updateProduct,
};
