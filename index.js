const express = require('express')
const cors = require('cors')
const app = express()
const port = 5000

// middleware
app.use(cors())
app.use(express.json())


const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = "mongodb+srv://SimpleDBuser:l1umvj9IOI2nkGz2@pumpkin-pie.42xr14b.mongodb.net/?appName=Pumpkin-Pie";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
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

    const db = client.db('gadget-store')
    const gadgetCollection = db.collection('gadgets')
    const userCollection = db.collection('users');

    // REGISTER USER
    app.post('/register', async (req, res) => {
      const { name, email, password, photoUrl } = req.body;

      const exists = await userCollection.findOne({ email });
      if (exists) {
        return res.status(400).send({ message: "User already exists" });
      }

      const bcrypt = require("bcrypt");
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = {
        name,
        email,
        password: hashedPassword,
        photoUrl: photoUrl || "",
      };

      await userCollection.insertOne(newUser);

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
        user: {
          name: user.name,
          email: user.email,
          photoUrl: user.photoUrl,
        }
      });
    });


    app.get('/gadgets', async (req, res) => {
      const result = await gadgetCollection.find().toArray()
      res.send(result);
    })


    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Server is running fine')
})

app.listen(port, () => {
  console.log(`gadget stores server is listining on port ${port}`)
})
