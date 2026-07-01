import mongoose from "mongoose";
import Product from "../models/Product.js";
import { sampleProducts } from "../data/sampleProducts.js";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log("MONGODB_URI was not set. Using in-memory demo data.");
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const seedProducts = sampleProducts.map(({ id, ...product }) => product);
      await Product.insertMany(seedProducts);
      console.log(`Seeded ${seedProducts.length} products into MongoDB.`);
    }

    console.log("MongoDB connected.");
    return true;
  } catch (error) {
    console.warn(`MongoDB unavailable. Falling back to in-memory data: ${error.message}`);
    return false;
  }
}
