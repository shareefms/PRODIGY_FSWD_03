import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { connectDB } from "./config/db.js";
import orderRoutes from "./routes/orders.js";
import productRoutes from "./routes/products.js";
import supportRoutes from "./routes/support.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",") : true,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database: req.app.locals.useMongo ? "mongodb" : "memory",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/support", supportRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((error, req, res, next) => {
  const status = error.status || 500;
  const message = status === 500 ? "Something went wrong on the server." : error.message;

  if (status === 500) {
    console.error(error);
  }

  res.status(status).json({ message });
});

async function startServer() {
  app.locals.useMongo = await connectDB();

  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
}

startServer();

export default app;
