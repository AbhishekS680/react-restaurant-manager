import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);

    // Call the login function from our context
    const result = await login(username, password);

    if (result.success) {
      navigate('/'); // Send them to the home page (or their profile) on success
    } else {
      // Replaces your pug 'if loginError' logic
      setError(result.error || "Invalid username or password, please try again.");
    }
  };

  return (
    <div>
      <h1>Login</h1>
      <p>Please enter your username and password.</p>
      
      {error && <p style={{ color: 'red' }}>{error}</p>}
      
      <form onSubmit={handleLogin}>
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
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default Login;