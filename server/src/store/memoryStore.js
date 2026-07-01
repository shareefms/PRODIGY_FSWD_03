import { sampleProducts } from "../data/sampleProducts.js";
import { serializeOrder, serializeProduct, serializeTicket } from "../utils/serializers.js";

let products = sampleProducts.map((product) => ({
  ...product,
  _id: product.id,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}));

let orders = [];
let tickets = [];

function matchesSearch(product, search) {
  if (!search) {
    return true;
  }

  const text = `${product.name} ${product.description} ${product.category} ${product.tags.join(" ")}`.toLowerCase();
  return text.includes(search.toLowerCase());
}

function sortProducts(items, sort) {
  const sorted = [...items];

  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "rating":
      return sorted.sort((a, b) => serializeProduct(b).averageRating - serializeProduct(a).averageRating);
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

export function getMemoryCategories() {
  return [...new Set(products.map((product) => product.category))].sort();
}

export function listMemoryProducts(query = {}) {
  const min = query.minPrice ? Number(query.minPrice) : null;
  const max = query.maxPrice ? Number(query.maxPrice) : null;

  const filtered = products.filter((product) => {
    const categoryMatch = !query.category || query.category === "All" || product.category === query.category;
    const minMatch = min === null || product.price >= min;
    const maxMatch = max === null || product.price <= max;
    const stockMatch = query.inStock !== "true" || product.inventory > 0;

    return categoryMatch && minMatch && maxMatch && stockMatch && matchesSearch(product, query.search);
  });

  return sortProducts(filtered, query.sort).map(serializeProduct);
}

export function getMemoryProduct(productId) {
  const product = products.find((item) => item.id === productId || item._id === productId);
  return product ? serializeProduct(product) : null;
}

export function addMemoryReview(productId, review) {
  const product = products.find((item) => item.id === productId || item._id === productId);

  if (!product) {
    return null;
  }

  product.reviews = [
    {
      ...review,
      createdAt: new Date().toISOString()
    },
    ...product.reviews
  ];
  product.updatedAt = new Date().toISOString();

  return serializeProduct(product);
}

export function createMemoryOrder(order) {
  orders.unshift(order);
  return serializeOrder(order);
}

export function decreaseMemoryInventory(orderItems) {
  for (const orderItem of orderItems) {
    const product = products.find((item) => item.id === orderItem.productId || item._id === orderItem.productId);

    if (product) {
      product.inventory = Math.max(0, product.inventory - orderItem.quantity);
      product.updatedAt = new Date().toISOString();
    }
  }
}

export function findMemoryOrder(trackingNumber) {
  const order = orders.find((item) => item.trackingNumber.toLowerCase() === trackingNumber.toLowerCase());
  return order ? serializeOrder(order) : null;
}

export function createMemoryTicket(ticket) {
  tickets.unshift(ticket);
  return serializeTicket(ticket);
}

export function findMemoryTicket(ticketNumber) {
  const ticket = tickets.find((item) => item.ticketNumber.toLowerCase() === ticketNumber.toLowerCase());
  return ticket ? serializeTicket(ticket) : null;
}
