import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  
  // We grab the logout function just in case we need to clear state, but mostly we just need the context to update on reload
  const handleRegister = async (e) => {
    e.preventDefault(); // Prevents the browser from refreshing the page
    setError(null);

    try {
      const response = await axios.post(
        'http://localhost:3000/register', 
        { username, password },
        { withCredentials: true } // Crucial for establishing the session
      );

      if (response.data.success) {
        // Since your server auto-logs the user in on register, we can redirect them
        // A full reload ensures the AuthContext catches the new session
        window.location.href = `/users/${response.data.userID}`; 
      }
    } catch (err) {
      if (err.response && err.response.status === 409) {
        setError("This username is already taken. Please choose another one.");
      } else {
        setError("An error occurred during registration.");
      }
    }
  };

  return (
    <div>
      <h1>Register</h1>
      <p>Please create your username and password. Do not forget your password.</p>
      
      {/* Replaces your pug 'if userTaken' logic */}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      
      <form onSubmit={handleRegister}>
        <p>
          <label>Username: </label>
          <input 
            type="text" 
            required 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
          />
        </p>
        <p>
          <label>Password: </label>
          <input 
            type="password" 
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
        </p>
        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default Register;