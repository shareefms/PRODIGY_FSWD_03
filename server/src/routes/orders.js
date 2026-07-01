import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import {
  createMemoryOrder,
  decreaseMemoryInventory,
  findMemoryOrder,
  getMemoryProduct
} from "../store/memoryStore.js";
import { httpError } from "../utils/httpError.js";
import { makeOrderTimeline, makeTrackingNumber } from "../utils/tokens.js";
import { serializeOrder, serializeProduct } from "../utils/serializers.js";

const router = express.Router();

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

function requireCustomer(customer = {}) {
  const normalized = {
    name: String(customer.name || "").trim(),
    email: String(customer.email || "").trim(),
    phone: String(customer.phone || "").trim(),
    address: String(customer.address || "").trim()
  };

  if (!normalized.name || !normalized.email || !normalized.phone || !normalized.address) {
    throw httpError(400, "Please provide name, email, phone, and delivery address.");
  }

  return normalized;
}

async function loadRequestedProducts(useMongo, itemRequests) {
  const requestedIds = [...new Set(itemRequests.map((item) => item.productId))];

  if (!useMongo) {
    return requestedIds.map(getMemoryProduct).filter(Boolean);
  }

  const objectIds = requestedIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  const products = await Product.find({ _id: { $in: objectIds } });
  return products.map(serializeProduct);
}

function buildOrderItems(itemRequests, catalogProducts) {
  return itemRequests.map((request) => {
    const quantity = Math.max(1, Number(request.quantity || 1));
    const product = catalogProducts.find((item) => item.id === request.productId || item._id?.toString() === request.productId);

    if (!product) {
      throw httpError(404, "One or more cart items are no longer available.");
    }

    if (quantity > product.inventory) {
      throw httpError(400, `${product.name} only has ${product.inventory} item(s) left.`);
    }

    return {
      productId: product.id,
      name: product.name,
      image: product.image,
      quantity,
      unitPrice: product.price,
      lineTotal: Number((product.price * quantity).toFixed(2))
    };
  });
}

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const itemRequests = Array.isArray(req.body.items) ? req.body.items : [];
    if (itemRequests.length === 0) {
      throw httpError(400, "Cart is empty.");
    }

    const customer = requireCustomer(req.body.customer);
    const catalogProducts = await loadRequestedProducts(req.app.locals.useMongo, itemRequests);
    const orderItems = buildOrderItems(itemRequests, catalogProducts);
    const subtotal = Number(orderItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
    const deliveryFee = subtotal >= 999 ? 0 : 49;
    const total = Number((subtotal + deliveryFee).toFixed(2));

    const orderPayload = {
      trackingNumber: makeTrackingNumber(),
      customer,
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: req.body.paymentMethod || "Cash on delivery",
      status: "Packing",
      statusTimeline: makeOrderTimeline(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    if (!req.app.locals.useMongo) {
      decreaseMemoryInventory(orderItems);
      const order = createMemoryOrder(orderPayload);
      return res.status(201).json({ order });
    }

    const order = await Order.create(orderPayload);

    await Promise.all(
      orderItems.map((item) =>
        Product.findByIdAndUpdate(item.productId, {
          $inc: { inventory: -item.quantity }
        })
      )
    );

    return res.status(201).json({ order: serializeOrder(order) });
  })
);

router.get(
  "/track/:trackingNumber",
  asyncRoute(async (req, res) => {
    if (!req.app.locals.useMongo) {
      const order = findMemoryOrder(req.params.trackingNumber);
      if (!order) {
        throw httpError(404, "Order not found. Please check the tracking number.");
      }
      return res.json({ order });
    }

    const order = await Order.findOne({
      trackingNumber: req.params.trackingNumber.toUpperCase()
    });

    if (!order) {
      throw httpError(404, "Order not found. Please check the tracking number.");
    }

    return res.json({ order: serializeOrder(order) });
  })
);

export default router;
