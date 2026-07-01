# Task-03 Local Store E-commerce Platform

A MERN stack e-commerce website for a neighborhood store. Customers can browse products, use sort and filters, add items to a shopping cart, place an order, track it, leave product reviews, and submit customer support requests.

## Tech Stack

- MongoDB with Mongoose models
- Express and Node.js API
- React with Vite
- REST API integration between frontend and backend

The server uses MongoDB when `MONGODB_URI` is configured. If MongoDB is not available, it falls back to an in-memory demo store so the project still runs for review.

## Folder Structure

```text
task-03-local-store-ecommerce-platform/
  client/       React storefront
  server/       Express API, Mongo models, seed data
  package.json  Root scripts for both apps
```

## Run Locally

```bash
npm run install:all
npm run dev
```

Then open:

- Frontend: `http://localhost:5173`
- API health: `http://localhost:5000/api/health`

## MongoDB Setup

Create `server/.env` from `server/.env.example` and set:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/local_store_ecommerce
CLIENT_ORIGIN=http://localhost:5173
```

When MongoDB is connected, the server automatically seeds sample products if the products collection is empty.

## Features

- Product listings with images, descriptions, prices, stock, categories, and tags
- Shopping cart with local persistence
- Checkout and order creation
- Order tracking with status timeline
- Customer reviews and average ratings
- Customer support ticket form
- Product search, category filter, stock filter, and sorting
