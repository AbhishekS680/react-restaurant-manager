import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CreateRestaurant = () => {
  const [name, setName] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [deliveryFee, setDeliveryFee] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post('http://localhost:3000/restaurants', {
        name: name,
        min_order: minOrder,
        delivery_fee: deliveryFee
      }, {
        withCredentials: true // Crucial: Sends your session cookie so the backend knows you are logged in!
      });

      if (response.data.success) {
        // Redirect the user to the order page so they can see their new restaurant
        navigate('/orders'); 
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError("An error occurred while creating the restaurant.");
      }
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <h2>Create a New Restaurant</h2>
      
      {error && <p style={{ color: '#721c24', backgroundColor: '#f8d7da', padding: '10px', borderRadius: '4px' }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label style={{ fontWeight: 'bold', display: 'block', marginTop: '15px' }}>Restaurant Name</label>
          <input 
            type="text" 
            required 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="e.g., The Prancing Pony"
          />
        </div>

        <div>
          <label style={{ fontWeight: 'bold', display: 'block', marginTop: '15px' }}>Minimum Order Amount ($)</label>
          <input 
            type="number" 
            step="0.01" 
            min="0"
            required 
            value={minOrder} 
            onChange={(e) => setMinOrder(e.target.value)} 
            placeholder="0.00"
            style={{ padding: '10px', width: '100%', border: '1px solid #ced4da', borderRadius: '4px', boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ fontWeight: 'bold', display: 'block', marginTop: '15px' }}>Delivery Fee ($)</label>
          <input 
            type="number" 
            step="0.01" 
            min="0"
            required 
            value={deliveryFee} 
            onChange={(e) => setDeliveryFee(e.target.value)} 
            placeholder="0.00"
            style={{ padding: '10px', width: '100%', border: '1px solid #ced4da', borderRadius: '4px', boxSizing: 'border-box', marginBottom: '20px' }}
          />
        </div>

        <button type="submit" style={{ width: '100%' }}>Create Restaurant</button>
      </form>
    </div>
  );
};

export default CreateRestaurant;