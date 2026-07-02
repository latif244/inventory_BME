const asyncHandler = require("express-async-handler");
const Product = require("../model/productModel");

const verifyProductOwnership = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (product.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error("User not authorized");
  }

  req.product = product;
  next();
});

module.exports = verifyProductOwnership;
