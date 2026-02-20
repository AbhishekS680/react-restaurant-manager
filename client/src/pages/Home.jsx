import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const { user } = useContext(AuthContext);

  return (
    <div>
      <h1>Welcome to the Restaurant Manager Website!</h1>
      <h2>You can create an account and place orders to a restaurant.</h2>
      <p>You can also view the other public profiles and what they ordered too. Try it today!</p>
      
      {user ? (
        <p>Welcome back, {user.username}!</p>
      ) : (
        <p>You'll need to log in before you can place an order.</p>
      )}
    </div>
  );
};

export default Home;