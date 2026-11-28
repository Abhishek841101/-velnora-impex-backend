
const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");
const uploadToCloudinary = require("../utils/uploadToCloudinary");
// CREATE PRODUCT


exports.createProduct = async (req, res) => {
  let uploadedImages = [];

  try {
    const {
      name,
      category,
      description,
      shortDescription,
      composition,
      packaging,
      manufacturer,
      featured,
    } = req.body;

    if (!name || !category || !description) {
      return res.status(400).json({
        success: false,
        message: "Name, category and description are required",
      });
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid product name",
      });
    }

    const existingProduct = await Product.findOne({ slug });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "Product already exists",
      });
    }

    // Upload images to Cloudinary
    for (const file of req.files || []) {
      const result = await uploadToCloudinary(file.buffer);

      uploadedImages.push({
        url: result.secure_url,
        publicId: result.public_id,
      });
    }

    const product = await Product.create({
      name: name.trim(),
      slug,
      category,
      description,
      shortDescription,
      composition,
      packaging,
      manufacturer,
      featured: featured === true || featured === "true",
      images: uploadedImages,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });

  } catch (error) {

    // Remove uploaded images if product creation fails
    await Promise.all(
      uploadedImages.map((image) =>
        cloudinary.uploader
          .destroy(image.publicId)
          .catch((err) =>
            console.error("Image cleanup failed:", err.message)
          )
      )
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// GET ALL PUBLIC PRODUCTS
exports.getAllProducts = async (req, res) => {
  try {
    const { search, category, featured, page = 1, limit = 12 } = req.query;

    const filter = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { manufacturer: { $regex: search, $options: "i" } },
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 12));

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),

      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / perPage),
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// GET SINGLE PRODUCT
exports.getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ADMIN: GET ALL PRODUCTS
exports.getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
