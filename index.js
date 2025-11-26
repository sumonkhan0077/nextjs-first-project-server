const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.abef6se.mongodb.net/?appName=Cluster0`;

// Create MongoDB Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// middleware
app.use(cors());

app.use(express.json());

// Default route
app.get("/", (req, res) => {
  res.send("export import server is running");
});

async function run() {
  try {
    await client.connect(); // MongoDB connected
    console.log("MongoDB connected");

    const db = client.db("nextjsProjectDB");
    const productsCollection = db.collection("products");

    // Example route: get all products
    app.get("/products", async (req, res) => {
      const result = await productsCollection.find().toArray();
      res.send(result);
    });

    // data pabo id te
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.findOne(query);
      res.send(result);
    });

    app.get("/popular-products", async (req, res) => {
      const cursor = productsCollection.find().sort({ price: -1 }).limit(8);
      const result = await cursor.toArray();
      res.send(result);
    });

    // Example route: add a product
    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productsCollection.insertOne(newProduct);
      res.send(result);
      });

      // update data
      app.patch("/products/:id", async (req, res) => {
        const id = req.params.id;
        const updatedProduct = req.body;
        const query = { _id: new ObjectId(id) };
        const update = {
          $set: {
            product_name: updatedProduct.name,
            brand: updatedProduct.brand,
            price: updatedProduct.price,
            currency: updatedProduct.currency,
            category: updatedProduct.category,
            type: updatedProduct.type,
            gender: updatedProduct.gender,
            material: updatedProduct.material,
            dial_color: updatedProduct.dial_color,
            band_color: updatedProduct.band_color,
            band_material: updatedProduct.band_material,
            water_resistant: updatedProduct.water_resistant,
            features: updatedProduct.features,
            rating: updatedProduct.rating,
            product_image: updatedProduct.image,
            description: updatedProduct.description,
            available_quantity: updatedProduct.stock,
          },
        };
        const result = await productsCollection.updateOne(query, update);
        res.send(result);
      });

      // delete data
      app.delete("/products/:id", async (req, res) => {
        const id = req.params.id;

        // ✅ The conversion happens here: new ObjectId(id)
        const query = { _id: new ObjectId(id) };

        const result = await productsCollection.deleteOne(query);
        res.send(result);
      });
    
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    //  await client.close();
  }
}

run().catch(console.dir);

// Start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
