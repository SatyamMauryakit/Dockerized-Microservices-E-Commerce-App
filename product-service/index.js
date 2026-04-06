const express = require("express");
const { MongoClient } = require("mongodb");
const path = require("path");

const app = express();
const client = new MongoClient(process.env.MONGO_URI || "mongodb://product-db:27017");
app.use(express.static(__dirname));

let dbReady = false;

async function connectDb() {
  if (dbReady) return;
  await client.connect();
  dbReady = true;
}

app.get("/products", async (req, res) => {
  try {
    await connectDb();
    await client.db("store").collection("products").find().toArray();
  } catch (error) {
    // Allow local usage without Mongo by serving the page anyway.
    console.warn("Mongo unavailable, serving static product page:", error.message);
  }
  // Return the product list HTML directly.
  res.sendFile(path.join(__dirname, "product-list.html"));
});

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.listen(5002, () => console.log("Product service on :5002"));