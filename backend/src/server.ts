import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app";
const uri = process.env.MONGODB_URI;
if (!uri)
  throw new Error("MONGODB_URI is required. Copy .env.example to .env.");
const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("PORT must be between 1 and 65535");
mongoose.set("sanitizeFilter", true);
await mongoose.connect(uri);
const server = createApp().listen(port, () =>
  console.log(`API http://localhost:${port}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    server.close(() => {
      void mongoose.disconnect();
    });
  });
