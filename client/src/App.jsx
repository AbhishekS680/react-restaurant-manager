import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './App.css';

// We will build these components next!
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UsersDirectory from './pages/UsersDirectory';
import Profile from './pages/Profile';
import OrderForm from './pages/OrderForm';
import Order from './pages/Order';
// import CreateRestaurant from './pages/CreateRestaurant';

function App() {
  return (
    <AuthProvider>
      <Router>
        {/* The Header stays outside of Routes so it appears on every page */}
        <Header />
        
        {/* The Routes determine what shows up below the header */}
        <main style={{ padding: '20px' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/users" element={<UsersDirectory />} />
            <Route path="/users/:id" element={<Profile />} />
            <Route path="/orders" element={<OrderForm />} />
            <Route path="/orders/:id" element={<Order />} />
            {/* <Route path="/create-restaurant" element={<CreateRestaurant />} /> */}
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;