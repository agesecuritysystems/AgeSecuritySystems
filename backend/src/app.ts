import express, { type Application } from "express";
import cors from "cors";

import { authHandler } from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import categoryRoutes from "./modules/categories/category.routes.js";
import brandRoutes from "./modules/brands/brand.routes.js";
import productRoutes from "./modules/products/product.routes.js";
import customerRoutes from "./modules/customers/customer.routes.js";
import dealerRoutes from "./modules/dealers/dealer.routes.js";
import inventoryRoutes from "./modules/inventory/inventory.routes.js";
import orderRoutes from "./modules/orders/order.routes.js";
import invoiceRoutes from "./modules/invoices/invoice.routes.js";
import paymentRoutes from "./modules/payments/payment.routes.js";
import serviceRequestRoutes from "./modules/service-requests/service-request.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import {
  notFoundHandler,
  errorHandler,
} from "./common/middleware/error.middleware.js";

const createServer = (): Application => {
  const app = express();

  app.use(
    cors({
      origin: process.env.FRONTEND_URL,
      credentials: true,
    }),
  );

  // better auth handler - must be before express.json()
  app.all("/api/auth/{*any}", authHandler);

  app.use(express.json());

  app.get("/", (_req, res) => {
    res.send("Server is running");
  });

  app.get("/api/v1/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Server is running very fast (👉ﾟヮﾟ)👉",
    });
  });

  app.use("/api/v1/users", userRoutes);
  app.use("/api/v1/categories", categoryRoutes);
  app.use("/api/v1/brands", brandRoutes);
  app.use("/api/v1/products", productRoutes);
  app.use("/api/v1/customers", customerRoutes);
  app.use("/api/v1/dealers", dealerRoutes);
  app.use("/api/v1/inventory", inventoryRoutes);
  app.use("/api/v1/orders", orderRoutes);
  app.use("/api/v1/invoices", invoiceRoutes);
  app.use("/api/v1/payments", paymentRoutes);
  app.use("/api/v1/service-requests", serviceRequestRoutes);
  app.use("/api/v1/dashboard", dashboardRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createServer;











