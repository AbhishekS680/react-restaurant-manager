const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const MongoDBStore = require("connect-mongodb-session")(session);
const { MongoClient, ObjectId } = require("mongodb");
const cors = require("cors"); // Required to let React talk to this server

const app = express();

// Setting up the monogoDB database
const url = "mongodb://localhost:27017/";
const dbName = "restaurant_manager";
const client = new MongoClient(url);

let db;
let collection;

// Enable CORS so your React app (usually port 5173 or 3000) can communicate with this API (port 3000)
// credentials: true is REQUIRED for sessions/cookies to work with React
app.use(cors({
    origin: "http://localhost:5173", // Change this to match your React App's URL
    credentials: true 
}));

app.use(express.json()); // Parses JSON bodies (sent by React)
app.use(express.urlencoded({ extended: true }));

// Setting up the MongoDB sessions
const store = new MongoDBStore({
    uri: url + dbName,
    collection: "sessiondata"
});

// Connecting to the MongoDB database
client.connect()
    .then(() => {
        console.log("Connected to MongoDB server!");
        db = client.db(dbName);
        collection = db.collection("users");
        app.listen(3000, () => {
            console.log("Server listening at http://localhost:3000/");
        });
    })
    .catch(err => {
        console.error("Failed to connect to MongoDB server", err);
    });

app.use(session({
    secret: "mcdonalds",
    resave: false,
    saveUninitialized: false,
    store: store,
    cookie: { 
        maxAge: 1000 * 60 * 60 * 24 // 1 Day
    }
}));

store.on("error", (error) => {
    console.log(error);
});

// ----- helper route for React -----

// React needs to ask the server "Am I logged in?" when the page loads
app.get("/session", (req, res) => {
    if (req.session.loggedin) {
        res.json({ 
            loggedin: true, 
            username: req.session.username, 
            userID: req.session.userID 
        });
    } else {
        res.json({ loggedin: false });
    }
});

// ----- ALL API ROUTES -----

// POST /register
app.post("/register", async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const user = await collection.findOne({ username: username });
        if (user) {
            return res.status(409).json({ error: "Username already taken." });
        }

        // NEW: Hash the password before saving!
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            username: username,
            password: hashedPassword, // Save the scrambled hash, not the plain text
            privacy: false,
            orderHistory: []
        };
        
        const userResult = await collection.insertOne(newUser);
        
        if (userResult && userResult.acknowledged) {
            req.session.loggedin = true;
            req.session.userID = userResult.insertedId.toString();
            req.session.username = username;

            req.session.save(err => {
                res.status(201).json({ success: true, userID: userResult.insertedId });
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server Error" });
    }
});

// POST /login
app.post("/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await collection.findOne({ username: username });
        
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Compare the plain text password from the login form to the hash in the database
        const match = await bcrypt.compare(password, user.password);

        if (match) {
            req.session.loggedin = true;
            req.session.userID = user._id.toString();
            req.session.username = username;

            req.session.save(err => {
                res.json({ success: true, userID: user._id });
            });
        } else {
            // Password didn't match
            res.status(401).json({ error: "Invalid credentials" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server Error" });
    }
});

// POST /logout
app.post("/logout", (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// GET /users
// Returns raw JSON array of users
app.get("/users", (req, res) => {
    let query = { privacy: false };

    if (req.query.name) {
        query.username = { $regex: req.query.name, $options: "i" };
    }

    collection.find(query).toArray()
        .then(users => {
            res.json(users);
        })
        .catch(err => {
            console.log(err);
            res.status(500).json({ error: "Server Error" });
        });
});

// GET /users/:id
app.get("/users/:id", (req, res) => {
    let userID;
    try {
        userID = new ObjectId(req.params.id);
    } catch (err) {
        return res.status(400).json({ error: "Invalid User ID format" });
    }

    collection.findOne({ _id: userID })
        .then(user => {
            if (!user) {
                return res.status(404).json({ error: "User not found" });
            }

            const ownProfile = (req.session.username === user.username) && req.session.loggedin;

            if (!ownProfile && user.privacy === true) {
                return res.status(403).json({ error: "Profile is private" });
            }
            
            // Return user data and a flag telling React if this is their own profile
            res.json({ user: user, ownProfile: ownProfile });
        })
        .catch(err => {
            console.log(err);
            res.status(500).json({ error: "Server Error" });
        });
});

// POST /users/:id/privacy
app.post("/users/:id/privacy", (req, res) => {
    if (!req.session.loggedin) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    if (req.session.userID.toString() != req.params.id) {
        return res.status(403).json({ error: "Forbidden" });
    }

    // Expecting JSON boolean now, not string "true"
    const changePrivacy = req.body.privacy; 

    collection.updateOne(
        { _id: new ObjectId(req.params.id) },
        { $set: { privacy: changePrivacy } }
    )
    .then(() => {
        res.json({ success: true, privacy: changePrivacy });
    })
    .catch(err => {
        res.status(500).json({ error: "Server Error" });
    });
});

// GET /orders/:id
app.get("/orders/:id", (req, res) => {
    const orderID = req.params.id;

    collection.findOne({ "orderHistory.id": orderID })
        .then(user => {
            if (!user) {
                return res.status(404).json({ error: "Order not found" });
            }

            const ownProfile = (req.session.username === user.username) && req.session.loggedin;

            if (!ownProfile && user.privacy === true) {
                return res.status(403).json({ error: "Order is private" });
            }

            const userOrder = user.orderHistory.find(order => order.id === orderID);
            res.json({ order: userOrder, orderOwner: user.username });
        })
        .catch(err => {
            console.log(err);
            res.status(500).json({ error: "Server Error" });
        });
});

// POST /orders
app.post("/orders", (req, res) => {
    if (!req.session.loggedin) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    let newOrder = req.body;
    newOrder.id = new ObjectId().toString();

    collection.updateOne(
        { _id: new ObjectId(req.session.userID) }, 
        { $push: { orderHistory: newOrder } }
    )
    .then(() => {
        res.status(201).json({ success: true, orderID: newOrder.id });
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({ error: "Server Error" });
    });
});

// // POST /restaurants - Create a new restaurant
// app.post("/restaurants", async (req, res) => {
//     // 1. Security check: Only logged-in users can create a restaurant
//     if (!req.session.loggedin) {
//         return res.status(401).json({ error: "You must be logged in to create a restaurant." });
//     }

//     const { name, min_order, delivery_fee } = req.body;

//     // 2. Format the new restaurant object
//     const newRestaurant = {
//         name: name,
//         min_order: parseFloat(min_order),
//         delivery_fee: parseFloat(delivery_fee),
//         ownerID: req.session.userID, // Tie the restaurant to the user who made it!
//         menu: {} // Start with an empty menu
//     };

//     try {
//         // 3. Make sure the name isn't already taken
//         const existing = await collection.findOne({ name: name }); // Assuming 'collection' is your DB reference. You might need to use db.collection("restaurants") depending on your setup.
//         if (existing) {
//             return res.status(409).json({ error: "A restaurant with this name already exists." });
//         }

//         // 4. Save to MongoDB (make sure you insert into a "restaurants" collection)
//         const result = await db.collection("restaurants").insertOne(newRestaurant);
        
//         if (result.acknowledged) {
//             res.status(201).json({ success: true, restaurantID: result.insertedId });
//         }
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ error: "Server Error" });
//     }
// });