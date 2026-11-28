
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const FormData = require("form-data");

async function testImageUpload() {
  try {
    const filePath = "D:/pune auto line/test-product.jpg";

    if (!fs.existsSync(filePath)) {
      throw new Error("Image file not found");
    }

    const login = await axios.post(
      "http://localhost:5000/api/admin/login",
      {
        email: "admin@velnoraimpex.com",
        password: process.env.ADMIN_PASSWORD,
      }
    );

    const token = login.data.token;

    const form = new FormData();

    form.append("name", "Velnora Image Test 001");
    form.append("category", "Pharmaceuticals");
    form.append("description", "Testing Cloudinary image upload");
    form.append("shortDescription", "Image upload test");
    form.append("composition", "Test composition");
    form.append("packaging", "10 Tablets");
    form.append("manufacturer", "Velnora Impex");
    form.append("featured", "true");

    form.append("images", fs.createReadStream(filePath));

    const response = await axios.post(
      "http://localhost:5000/api/products",
      form,
      {
        headers: {
          ...form.getHeaders(),
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(
      JSON.stringify(response.data, null, 2)
    );

  } catch (error) {
    console.error(
      "UPLOAD ERROR:",
      error.response?.data || error.message
    );
  }
}

require("dotenv").config();
testImageUpload();
