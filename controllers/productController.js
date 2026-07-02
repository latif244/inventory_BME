const asyncHandler = require("express-async-handler");
const Product = require("../model/productModel");
const Activity = require("../model/activityModel");

// Create Product
const createProduct = asyncHandler(async (req, res) => {
  const { name, sku, category, quantity, price, description, image } = req.body;

  // Validation
  if (!name || !category || !quantity || !price || !description) {
    res.status(400);
    throw new Error("Please fill in all fields");
  }

  // Handle Image upload dynamically depending on the frontend setup (mocked as simple object for now)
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

  // Phase 12 Log Forensic Creation
  await Activity.create({
    action: "CREATED",
    details: `Added new equipment: ${product.name} (SKU: ${product.sku}). Quantity: ${product.quantity}.`,
    user: req.user.id
  });

  res.status(201).json(product);
});

// Get all Products
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ user: req.user.id }).sort("-createdAt");
  res.status(200).json(products);
});

// Get single Product
const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  // Match product to its user
  if (product.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error("User not authorized");
  }
  res.status(200).json(product);
});

// Delete Product
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  // Match product to its user
  if (product.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error("User not authorized");
  }
  const deletedSku = product.sku;
  const deletedName = product.name;
  
  await product.deleteOne();

  // Phase 12 Log Forensic Deletion
  await Activity.create({
    action: "DELETED",
    details: `Expunged equipment: ${deletedName} (SKU: ${deletedSku}) entirely from local database.`,
    user: req.user.id
  });

  res.status(200).json({ message: "Product deleted." });
});

// Update Product
const updateProduct = asyncHandler(async (req, res) => {
  const { name, category, quantity, price, description, image } = req.body;
  const { id } = req.params;

  const product = await Product.findById(id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  // Match product to its user
  if (product.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error("User not authorized");
  }

  // Update Product
  const updatedProduct = await Product.findByIdAndUpdate(
    { _id: id },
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

  // Phase 12 Log Forensic Updates
  await Activity.create({
    action: "UPDATED",
    details: `Modified physical constraints for: ${updatedProduct.name} (SKU: ${updatedProduct.sku}).`,
    user: req.user.id
  });

  res.status(200).json(updatedProduct);
});

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  deleteProduct,
  updateProduct,
};
