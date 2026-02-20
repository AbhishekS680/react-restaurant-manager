Owner: Abhishek Sinha
Project Name: React Restaurant Manager

Overview:
This project is a modern, decoupled MERN stack application (MongoDB, Express, React, Node.js). The backend serves as an API, while the React frontend handles the user interface and routing. Passwords are securely hashed using bcrypt.

How to run the application:

1. Make sure that mongod (mongoDB service) is running locally on your computer on the default port (27017).
2. Open a terminal and navigate to the main project folder (the root directory).
3. Run 'npm install' to install all backend dependencies (express, mongodb, bcrypt, cors, concurrently, etc.).
4. Navigate to the frontend folder by typing 'cd client', run 'npm install' to install the React dependencies, and then type 'cd ..' to return to the main folder.
5. Run 'npm run seed' to reset the database and initialize it with the default users. (You only need to do this once, or whenever you want a fresh database).
6. Run 'npm run dev' to start BOTH the backend API and the React frontend simultaneously.
7. Once the servers are running, you can access the website by opening http://localhost:5173/ in your browser.
