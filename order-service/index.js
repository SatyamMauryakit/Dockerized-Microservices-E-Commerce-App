const express = require("express");
const redis = require("redis");
const axios = require("axios");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const cache = redis.createClient({ url: process.env.REDIS_URL || "redis://order-cache:6379" });
cache.on("error", (err) => {
  console.error("Redis unavailable, continuing without cache:", err.message);
});

let cacheReady = false;

async function connectCache() {
  try {
    await cache.connect();
    cacheReady = true;
    console.log("Redis cache connected");
  } catch (error) {
    console.warn("Redis connection failed, running without cache:", error.message);
  }
}
connectCache();

app.get("/orders", (req, res) => {
  // Render order form for browser/gateway GET requests.
  res.sendFile(path.join(__dirname, "order-form.html"));
});

app.post("/orders", async (req, res) => {
  try {
    if (cacheReady) {
      await cache.set("order:last", JSON.stringify(req.body || {}));
    }
  } catch (error) {
    console.warn("Failed to cache order payload:", error.message);
  }
  res.status(201).json({ status: "created" });
});

app.get("/health", (req, res) => res.json({ status: "ok" }));


app.listen(5003, () => console.log("Order service on :5003"));