import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/'); 
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/" style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#212529' }}>
          🍽️ Restaurant Manager
        </Link>
      </div>

      <div className="nav-links">
        <Link to="/users">Users</Link>
        
        {user ? (
          <>
            <Link to={`/users/${user.id}`}>My Profile</Link>
            <Link to="/orders">Order Food</Link>
            {/* <Link to="/create-restaurant">Add Restaurant</Link> <-- ADD THIS LINE */}
            <button className="logout-btn" onClick={handleLogout}>
              Logout ({user.username})
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">
              <button style={{ padding: '8px 15px' }}>Register</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Header;