const express = require('express');
const cors = require('cors');
const app = express();
const port = 5000;

// middleware
app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = "mongodb+srv://SimpleDBuser:l1umvj9IOI2nkGz2@pumpkin-pie.42xr14b.mongodb.net/?appName=Pumpkin-Pie";

// Create MongoClient
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    const db = client.db('gadget-store');
    const gadgetCollection = db.collection('gadgets');
    const userCollection = db.collection('users');

    // REGISTER USER
    app.post('/register', async (req, res) => {
      const { name, email, password, photoUrl } = req.body;
      const exists = await userCollection.findOne({ email });
      if (exists) return res.status(400).send({ message: "User already exists" });

      const bcrypt = require("bcrypt");
      const hashedPassword = await bcrypt.hash(password, 10);

      await userCollection.insertOne({ name, email, password: hashedPassword, photoUrl: photoUrl || "" });
      res.send({ message: "User created successfully" });
    });

    // LOGIN USER
    app.post('/login', async (req, res) => {
      const { email, password } = req.body;
      const user = await userCollection.findOne({ email });
      if (!user) return res.status(400).send({ message: "Invalid email" });

      const bcrypt = require("bcrypt");
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).send({ message: "Invalid password" });

      res.send({
        message: "Login successful",
        user: { name: user.name, email: user.email, photoUrl: user.photoUrl }
      });
    });

    // GET ALL GADGETS OR FILTER BY USER EMAIL
    app.get('/gadgets', async (req, res) => {
      try {
        const email = req.query.email;
        const query = email ? { userEmail: email } : {};
        const gadgets = await gadgetCollection.find(query).toArray();
        res.json(gadgets);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Failed to fetch gadgets" });
      }
    });

    // GET GADGET BY ID
    app.get('/gadgets/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const item = await gadgetCollection.findOne({ _id: new ObjectId(id) });
        if (!item) return res.status(404).send({ message: "Item not found" });
        res.send(item);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Failed to fetch gadget" });
      }
    });

    // GET LATEST 3 GADGETS
    app.get('/latest', async (req, res) => {
      try {
        const latest = await gadgetCollection
          .find()
          .sort({ created_at: -1 })
          .limit(3)
          .toArray();
        res.json(latest);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Failed to fetch latest gadgets" });
      }
    });

    // ADD NEW GADGET
    app.post('/gadgets', async (req, res) => {
      try {
        const gadget = { ...req.body, created_at: new Date() };
        if (!gadget.userEmail) return res.status(400).send({ message: "userEmail is required" });

        const result = await gadgetCollection.insertOne(gadget);
        res.json(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Failed to add gadget" });
      }
    });

    // DELETE GADGET BY ID
    app.delete('/gadgets/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const result = await gadgetCollection.deleteOne({ _id: new ObjectId(id) });
        res.json(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Failed to delete gadget" });
      }
    });

    await client.db("admin").command({ ping: 1 });
    console.log("Connected to MongoDB successfully!");
  } finally {
    // client.close(); // do not close for server
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Server is running fine');
});

app.listen(port, () => {
  console.log(`Gadget store server is listening on port ${port}`);
});
