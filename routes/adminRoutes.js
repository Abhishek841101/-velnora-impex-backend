
const express = require("express");
const router = express.Router();

const {
  loginAdmin,
} = require("../controllers/adminController");

const protectAdmin = require("../middleware/authMiddleware");

router.post("/login", loginAdmin);

router.get("/profile", protectAdmin, (req, res) => {
  res.json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
});

module.exports = router;
