const mongo = require('mongodb');
const bcrypt = require('bcrypt');

const userNames = ["winnifred", "lorene", "cyril", "vella", "erich", "pedro", "madaline", "leoma", "merrill",  "jacquie"];
const users = [];

// We use hashSync here to easily hash passwords while building the array
userNames.forEach(name => {
	let u = {};
	u.username = name;
	u.password = bcrypt.hashSync(name, 10); // 10 is the "salt rounds" (how secure the hash is)
	u.privacy = false;
    u.orderHistory = [];
	users.push(u);
});

//config
const config = {
	dbIp: "mongodb://localhost:27017/",
	dbName:'restaurant_manager'
}

let mongoClient;

//connects to a database and resolves with the db object
async function connectToDatabase() {	
	try {	
		mongoClient = new mongo.MongoClient(config.dbIp);
		console.log("Connecting to database...");
		await mongoClient.connect();
		let db = mongoClient.db(config.dbName);
		console.log("Connected to database:", config.dbName);

		return db; //resolve with the db object
	} catch (err) {
		console.error("Error connecting to database:", err);
		throw err;
	}
}

//CRUD
async function insertUsers(db){
	console.log("Inserting users...");
	try{
		let result = await db.collection("users").insertMany(users);
		console.log(result.insertedCount + ` users successfully added (should be ${userNames.length}).`);
	} catch (err) {
		console.error("Error inserting users:", err);
		throw err;
	}
}

//main chain
connectToDatabase()														//open
	.then(async (db) => {
		await db.dropDatabase(); 										//reset
		await insertUsers(db);											//initialize
	})			
	.then(() => console.log("Database initialization complete."))
	.catch((err) => console.error("Database initialization failed:", err))
	.finally(() => {
		if (mongoClient) {
			mongoClient.close(); // close
		}
	});