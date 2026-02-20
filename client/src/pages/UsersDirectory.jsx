import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const UsersDirectory = () => {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Function to fetch users from your server
  const fetchUsers = async (query = '') => {
    setLoading(true);
    try {
      // If there's a search query, append it to the URL
      const url = query ? `http://localhost:3000/users?name=${query}` : 'http://localhost:3000/users';
      const response = await axios.get(url);
      setUsers(response.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all users when the component first loads
  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle the search form submission
  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(searchQuery);
  };

  // Handle clearing the search
  const clearSearch = () => {
    setSearchQuery('');
    fetchUsers('');
  };

  return (
    <div>
      <h1>Users Directory</h1>
      
      <form onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="Search for a user..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit" style={{ marginLeft: '10px' }}>Search</button>
      </form>
      
      <button onClick={clearSearch} style={{ marginBottom: '20px' }}>Clear Search</button>

      <h3>All Users (Public)</h3>
      
      {loading ? (
        <p>Loading users...</p>
      ) : users.length > 0 ? (
        <ul>
          {users.map(user => (
            <li key={user._id}>
              <Link to={`/users/${user._id}`}>{user.username}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No users were found that matches your search.</p>
      )}
    </div>
  );
};

export default UsersDirectory;