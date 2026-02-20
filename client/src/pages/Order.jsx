import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const Order = () => {
  const { id } = useParams(); // Grabs the order ID from the URL (e.g., /orders/123)
  const [orderData, setOrderData] = useState(null);
  const [owner, setOwner] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/orders/${id}`, {
          withCredentials: true // Required so the server knows if we are allowed to view a private order
        });
        
        setOrderData(response.data.order);
        setOwner(response.data.orderOwner);
      } catch (err) {
        if (err.response && err.response.status === 403) {
          setError("Forbidden: This order history is private.");
        } else if (err.response && err.response.status === 404) {
          setError("Order not found.");
        } else {
          setError("An error occurred while loading the order.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) return <p>Loading order details...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!orderData) return null;

  return (
    <div>
      <h1>Order Summary</h1>
      <p>
        <strong>Order ID: </strong> {orderData.id}
      </p>
      <p>
        <strong>Restaurant: </strong> {orderData.restaurantName}
      </p>
      <p>
        <strong>Order Placed By: </strong> {owner}
      </p>
      
      <p><strong>Items Ordered:</strong></p>
      <ul>
        {Object.values(orderData.order).map((item, index) => (
          <li key={index}>
            {item.name} (Quantity: {item.quantity})
          </li>
        ))}
      </ul>
      
      <hr />
      
      <p><strong>Subtotal: </strong> ${orderData.subtotal.toFixed(2)}</p>
      <p><strong>Delivery Fee: </strong> ${orderData.fee.toFixed(2)}</p>
      <p><strong>Tax: </strong> ${orderData.tax.toFixed(2)}</p>
      <h2>Total: ${orderData.total.toFixed(2)}</h2>
    </div>
  );
};

export default Order;