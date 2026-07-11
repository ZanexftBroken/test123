/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// --- Gemini Client Lazy Initializer ---
let aiClient: any = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Configure it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// --- eCommerce Storefront Memory Cache ---
// Simulating cloud Firestore collections for our CoolChips eCommerce website integration
let websiteOrders: any[] = [];
let synchronizedProducts: any[] = [];
let syncQueue: any[] = []; // In-memory database sync events

// Default coupons synced across POS & Web
let activeCoupons = [
  { code: "COOL10", type: "percentage", value: 10, minPurchase: 15, desc: "10% off on premium snack line" },
  { code: "VIP20", type: "percentage", value: 20, minPurchase: 40, desc: "20% off for elite tier VIP members" },
  { code: "CHIPFREE", type: "fixed", value: 5, minPurchase: 20, desc: "$5 off flat on Artisanal chips orders" }
];

// --- BACKEND API ENDPOINTS ---

// Server health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV || "development", timestamp: new Date().toISOString() });
});

// Secure server-side Gemini analysis proxy
app.post("/api/gemini", async (req, res) => {
  try {
    const { prompt, storeContext } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are the Swift POS Enterprise AI Business Assistant.
You have access to the store's real-time database state (products, orders, customers, shift registers, and historical accounting data).
Use the provided STORE DATA CONTEXT to analyze and answer the user's question.
Be extremely detailed, operational, and perform calculations accurately if requested (e.g. sales, profit margins, inventory levels).

STORE DATA CONTEXT:
${JSON.stringify(storeContext || {}, null, 2)}

Provide answers in professional, clean Markdown. Do not mention any code paths or file names. Speak with executive-level clarity.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: `${systemInstruction}\n\nUser Question: ${prompt}` }] }
      ]
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini API server-side execution failed:", err);
    res.status(500).json({ error: err.message || "Internal AI Execution Error" });
  }
});

// CoolChips eCommerce website endpoints
app.get("/api/website/orders", (req, res) => {
  res.json({ orders: websiteOrders });
});

// Website places a new order
app.post("/api/website/orders", (req, res) => {
  const newOrder = {
    id: `web-ord-${Date.now()}`,
    receiptNumber: `WEB-${Math.floor(100000 + Math.random() * 900000)}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    status: "Pending COD"
  };
  websiteOrders.unshift(newOrder);
  res.status(201).json({ success: true, order: newOrder });
});

// POS polls pending orders to sync
app.get("/api/website/orders/pending", (req, res) => {
  const pending = websiteOrders.filter(o => o.status === "Pending COD");
  res.json({ pending });
});

// POS marks an order as received and synced
app.post("/api/website/orders/sync-ack", (req, res) => {
  const { orderId } = req.body;
  const orderIdx = websiteOrders.findIndex(o => o.id === orderId);
  if (orderIdx !== -1) {
    websiteOrders[orderIdx].status = "Synced To POS";
    return res.json({ success: true });
  }
  res.status(404).json({ error: "Order not found" });
});

// Sync products from POS to Website and vice versa
app.get("/api/website/products", (req, res) => {
  res.json({ products: synchronizedProducts });
});

app.post("/api/website/products/sync", (req, res) => {
  const { products } = req.body;
  if (Array.isArray(products)) {
    synchronizedProducts = products;
    return res.json({ success: true, count: products.length });
  }
  res.status(400).json({ error: "Invalid product registry" });
});

// Coupon lists
app.get("/api/website/coupons", (req, res) => {
  res.json({ coupons: activeCoupons });
});

app.post("/api/website/coupons", (req, res) => {
  const { coupon } = req.body;
  if (coupon && coupon.code) {
    activeCoupons.push(coupon);
    return res.json({ success: true, coupons: activeCoupons });
  }
  res.status(400).json({ error: "Invalid coupon payload" });
});

// --- INTEGRATE VITE FOR HOT PREVIEWS ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Swift POS Fullstack Service] Running at http://localhost:${PORT}`);
  });
}

startServer();
