const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config(); 
const app = express();
const port = process.env.PORT || 3100; // ✅ Port variable set for Vercel

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.send("PetPaw Server is Running...");
});


// MongoDB Connection

const uri = process.env.DB_URI; 

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

async function run() {
    try {
        await client.connect();

        const database = client.db("petpawDB");
        const listingsCollection = database.collection("listings");
        const ordersCollection = database.collection("orders");

        // -------------------------
        // ✔ Add Listing (POST)
        // -------------------------
        app.post("/add-listing", async (req, res) => {
            const data = req.body;
            const date = new Date();
            data.createdAt = date;
            
            const result = await listingsCollection.insertOne(data);
            res.send(result);
        }); 

        
        // ✔ Get All Listings (GET)
        
        app.get("/all-listings", async (req, res) => {
            const result = await listingsCollection.find().toArray();
            res.send(result);
        });
        app.get("/recent-listings", async (req, res) => {
            const result = await listingsCollection.find().toArray();
            res.send(result);
        }); 
        

        // ✔ Filter by Category
        
        app.get("/listings-by-category", async (req, res) => {
            const categoryName = req.query.category; 
            
            if (!categoryName) {
                return res.status(400).send({ message: "Category query parameter is required." });
            }
            
            
            const query = { category: { $regex: new RegExp(`^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } };
            
            const result = await listingsCollection.find(query).toArray();
            res.send(result);
        });
        
        
        //  Get Listings by Owner Email 
        
        app.get("/my-listings-by-email", async (req, res) => {
            const email = req.query.email;
            if (!email) {
                return res.status(400).send({ message: "Owner email is required." });
            }
            
            const result = await listingsCollection.find({ ownerEmail: email }).toArray();
            res.send(result);
        });


        // -------------------------
        // ✔ Single Listing Details
        // -------------------------
        app.get("/listing/:id", async (req, res) => {
            const id = req.params.id;
            const objId = new ObjectId(id);
            const result = await listingsCollection.findOne({ _id: objId });
            res.send(result);
        });

        // -------------------------
        // ✔ Delete Listing
        // -------------------------
        app.delete("/listing/:id", async (req, res) => {
            const id = req.params.id;
            const objId = new ObjectId(id);
            const result = await listingsCollection.deleteOne({ _id: objId });
            res.send(result);
        });

        // -------------------------
        // ✔ Update Listing
        // -------------------------
        app.put("/listing/:id", async (req, res) => {
            const id = req.params.id;
            const updateData = req.body;
            const objId = new ObjectId(id);

            const result = await listingsCollection.updateOne(
                { _id: objId },
                { $set: updateData }
            );

            res.send(result);
        });

        // -------------------------
        // ✔ Add Order (POST)
        // -------------------------
        app.post("/add-order", async (req, res) => {
            const order = req.body;
            const result = await ordersCollection.insertOne(order);
            res.send(result);
        });

        // -------------------------
        // ✔ My Orders (GET) 
        // -------------------------
        app.get("/my-orders", async (req, res) => {
            const email = req.query.email;
            
            const result = await ordersCollection.find({ buyerEmail: email }).toArray(); 
            res.send(result);
        });

        
        // Ping
        
        console.log("PetPaw Server Connected to MongoDB Successfully!");

    } finally {
        //
    }
}

run().catch(console.dir);


app.listen(port, () => {
    console.log(`PetPaw Server running on port ${port}`);
});