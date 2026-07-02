const express = require("express");
const router = express.Router();
const protect = require("../middleWare/authMiddleware");
const verifyProductOwnership = require("../utils/verifyProductOwnership");
const {
  createProduct,
  getProducts,
  getProduct,
  deleteProduct,
  updateProduct,
} = require("../controllers/productController");

router.post("/", protect, createProduct);
router.patch("/:id", protect, verifyProductOwnership, updateProduct);
router.get("/", protect, getProducts);
router.get("/:id", protect, verifyProductOwnership, getProduct);
router.delete("/:id", protect, verifyProductOwnership, deleteProduct);

module.exports = router;
