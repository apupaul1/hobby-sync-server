const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.rbn9qen.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const hobbyCollection = client.db("Hobby-Hub").collection("hobbies");

    app.get("/hobbies", async (req, res) => {
      const result = await hobbyCollection.find().toArray();
      res.send(result);
    });

    app.get("/hobbies/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await hobbyCollection.findOne(query);
      res.send(result);
    });

    app.get("/hobbies/creator/:name" , async (req,res) =>{
      const name = req.params.name;
      const query = {name : name};
      const result = await hobbyCollection.find(query).toArray();
      res.send(result);
    })

    app.post("/hobbies", async (req, res) => {
      const newHobby = req.body;
      console.log(newHobby);
      const result = await hobbyCollection.insertOne(newHobby);
      res.send(result);
    });

    app.delete('/hobbies/:id', async (req,res) => {
      const id = req.params.id;
      const query = {_id : new ObjectId(id)}
      const result = await hobbyCollection.deleteOne(query); 
      res.send(result);  
    })

    app.put('/hobbies/:id',async(req,res )=>{
      const id = req.params.id;
      const filter = {_id : new ObjectId(id) }
      const hobby = req.body

      const updatedDoc = {
        $set: {
          groupName : hobby.groupName ,
          catagory : hobby.catagory ,
          location : hobby.location ,
          members : hobby.members ,
          date : hobby.date ,
          url : hobby.url ,
          description : hobby.description
        }
      }

      const options = { upsert : true};

      const result = await hobbyCollection.updateOne(filter,updatedDoc,options);
      res.send(result);

    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hobby is calling you.");
});

app.listen(port, () => {
  console.log(`Hobby is calling you on port ${port}`);
});
