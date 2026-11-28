
const express = require("express");
const router = express.Router();

const protectAdmin = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  createProduct,
  getAllProducts,
  getProductBySlug,
  updateProduct,
  deleteProduct,
  getAdminProducts,
} = require("../controllers/productController");

// PUBLIC ROUTES
router.get("/", getAllProducts);

// ADMIN ROUTES
router.get("/admin/all", protectAdmin, getAdminProducts);

router.post(
  "/",
  protectAdmin,
  upload.array("images", 5),
  createProduct
);

router.put("/:id", protectAdmin, updateProduct);

router.delete("/:id", protectAdmin, deleteProduct);

// SINGLE PRODUCT
router.get("/:slug", getProductBySlug);

module.exports = router;
