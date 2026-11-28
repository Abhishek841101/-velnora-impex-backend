
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");

dotenv.config();

const connectDB = require("./config/db");
const cloudinary = require("./config/cloudinary");
const adminRoutes = require("./routes/adminRoutes");
const productRoutes = require("./routes/productRoutes");
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Velnora Impex API Running",
  });
});
app.use("/api/admin", adminRoutes);

app.use("/api/products", productRoutes);
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  console.log(
    "Cloudinary Configured:",
    Boolean(cloudinary.config().cloud_name)
  );

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
