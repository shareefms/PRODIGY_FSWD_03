import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import {
  addMemoryReview,
  getMemoryCategories,
  getMemoryProduct,
  listMemoryProducts
} from "../store/memoryStore.js";
import { httpError } from "../utils/httpError.js";
import { serializeProduct } from "../utils/serializers.js";

const router = express.Router();

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

function buildProductFilter(query) {
  const filter = {};

  if (query.category && query.category !== "All") {
    filter.category = query.category;
  }

  if (query.search) {
    const searchRegex = new RegExp(query.search, "i");
    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { category: searchRegex },
      { tags: searchRegex }
    ];
  }

  if (query.inStock === "true") {
    filter.inventory = { $gt: 0 };
  }

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) {
      filter.price.$gte = Number(query.minPrice);
    }
    if (query.maxPrice) {
      filter.price.$lte = Number(query.maxPrice);
    }
  }

  return filter;
}

function getSort(sort) {
  switch (sort) {
    case "price-asc":
      return { price: 1 };
    case "price-desc":
      return { price: -1 };
    case "name":
      return { name: 1 };
    default:
      return { featured: -1, createdAt: -1 };
  }
}

router.get(
  "/",
  asyncRoute(async (req, res) => {
    if (!req.app.locals.useMongo) {
      return res.json({
        products: listMemoryProducts(req.query),
        categories: getMemoryCategories()
      });
    }

    const products = await Product.find(buildProductFilter(req.query)).sort(getSort(req.query.sort));
    const serializedProducts = products.map(serializeProduct);

    if (req.query.sort === "rating") {
      serializedProducts.sort((a, b) => b.averageRating - a.averageRating);
    }

    const categories = await Product.distinct("category");

    return res.json({
      products: serializedProducts,
      categories: categories.sort()
    });
  })
);

router.get(
  "/:productId",
  asyncRoute(async (req, res) => {
    if (!req.app.locals.useMongo) {
      const product = getMemoryProduct(req.params.productId);
      if (!product) {
        throw httpError(404, "Product not found.");
      }
      return res.json({ product });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
      throw httpError(404, "Product not found.");
    }

    const product = await Product.findById(req.params.productId);
    if (!product) {
      throw httpError(404, "Product not found.");
    }

    return res.json({ product: serializeProduct(product) });
  })
);

router.post(
  "/:productId/reviews",
  asyncRoute(async (req, res) => {
    const rating = Number(req.body.rating);
    const author = String(req.body.author || "").trim();
    const comment = String(req.body.comment || "").trim();

    if (!author || !comment || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw httpError(400, "Please send author, comment, and a rating from 1 to 5.");
    }

    const review = {
      author,
      rating,
      comment,
      createdAt: new Date()
    };

    if (!req.app.locals.useMongo) {
      const product = addMemoryReview(req.params.productId, review);
      if (!product) {
        throw httpError(404, "Product not found.");
      }
      return res.status(201).json({ product });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
      throw httpError(404, "Product not found.");
    }

    const product = await Product.findById(req.params.productId);
    if (!product) {
      throw httpError(404, "Product not found.");
    }

    product.reviews.unshift(review);
    await product.save();

    return res.status(201).json({ product: serializeProduct(product) });
  })
);

export default router;
