import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

// Hardcoded restaurant data from your original orderform.js
const aragorn = {
  id: 0, name: "Aragorn's Orc BBQ", min_order: 20, delivery_fee: 5,
  menu: {
    "Appetizers": {
      0: { name: "Orc feet", description: "Seasoned and grilled over an open flame.", price: 5.50 },
      1: { name: "Pickled Orc fingers", description: "Served with warm bread, 5 per order.", price: 4.00 },
      2: { name: "Sauron's Lava Soup", description: "It's just really spicy water.", price: 7.50 },
      3: { name: "Eowyn's (In)Famous Stew", description: "Bet you can't eat it all.", price: 0.50 },
      4: { name: "The 9 rings of men.", description: "The finest of onion rings served with 9 different dipping sauces.", price: 14.50 }
    },
    "Combos": {
      5: { name: "Buying the Farm", description: "An arm and a leg, a side of cheek meat, and a buttered biscuit.", price: 15.99 },
      6: { name: "The Black Gate Box", description: "Lots of unidentified pieces. Serves 50.", price: 65.00 },
      7: { name: "Mount Doom Roast Special with Side of Precious Onion Rings.", description: "Smeagol's favorite.", price: 15.75 },
      8: { name: "Morgoth's Scorched Burgers with Chips", description: "Blackened beyond recognition.", price: 13.33 },
      10: { name: "Slab of Lurtz Meat with Greens.", description: "Get it while supplies last.", price: 17.50 },
      11: { name: "Rangers Field Feast.", description: "Is it chicken? Is it rabbit? Or...", price: 5.99 }
    },
    "Drinks": {
      12: { name: "Orc's Blood Mead", description: "It's actually raspberries - Orc's blood would be gross.", price: 5.99 },
      13: { name: "Gondorian Grenache", description: "A fine rose wine.", price: 7.99 },
      14: { name: "Mordor Mourvedre", description: "A less-fine rose wine.", price: 5.99 }
    }
  }
};

const legolas = {
  id: 1, name: "Lembas by Legolas", min_order: 15, delivery_fee: 3.99,
  menu: {
    "Lembas": {
      0: { name: "Single", description: "One piece of lembas.", price: 3 },
      1: { name: "Double", description: "Two pieces of lembas.", price: 5.50 },
      2: { name: "Triple", description: "Three pieces, which should be more than enough.", price: 8.00 }
    },
    "Combos": {
      3: { name: "Second Breakfast", description: "Two pieces of lembas with honey.", price: 7.50 },
      4: { name: "There and Back Again", description: "All you need for a long journey - 6 pieces of lembas, salted pork, and a flagon of wine.", price: 25.99 },
      5: { name: "Best Friends Forever", description: "Lembas and a heavy stout.", price: 6.60 }
    }
  }
};

const frodo = {
  id: 2, name: "Frodo's Flapjacks", min_order: 35, delivery_fee: 6,
  menu: {
    "Breakfast": {
      0: { name: "Hobbit Hash", description: "Five flapjacks, potatoes, leeks, garlic, cheese.", price: 9.00 },
      1: { name: "The Full Flapjack Breakfast", description: "Eight flapjacks, two sausages, 3 eggs, 4 slices of bacon, beans, and a coffee.", price: 14.00 },
      2: { name: "Southfarthing Slammer", description: "15 flapjacks and 2 pints of syrup.", price: 12.00 }
    },
    "Luncheon": {
      9: { name: "Shepherd's Pie", description: "A classic. Includes 3 pies.", price: 15.99 },
      10: { name: "Roast Pork", description: "An entire pig slow-roasted over a fire.", price: 27.99 }
    }
  }
};

const restaurants = {
  "Aragorn's Orc BBQ": aragorn,
  "Lembas by Legolas": legolas,
  "Frodo's Flapjacks": frodo
};

const OrderForm = () => {
  const { user } = useContext(AuthContext);
  
  // React State replaces your global let variables
  const [selectedRestName, setSelectedRestName] = useState("Aragorn's Orc BBQ");
  const [order, setOrder] = useState({});

  const currentRestaurant = restaurants[selectedRestName];

  // Derived State (calculated on the fly instead of manually updating like in vanilla JS)
  const subtotal = Object.values(order).reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.13;
  const deliveryFee = currentRestaurant.delivery_fee;
  const total = subtotal + tax + deliveryFee;

  // Handle changing the restaurant drop-down
  const handleRestaurantChange = (e) => {
    const newRestName = e.target.value;
    if (Object.keys(order).length > 0) {
      if (!window.confirm("Are you sure you want to clear your order and switch menus?")) {
        return; // User cancelled
      }
    }
    setOrder({}); // Clear order
    setSelectedRestName(newRestName); // Switch menu
  };

  // Add item to order state
  const addItem = (id, item) => {
    setOrder(prevOrder => {
      const existingItem = prevOrder[id];
      if (existingItem) {
        return { ...prevOrder, [id]: { ...existingItem, quantity: existingItem.quantity + 1 } };
      } else {
        return { ...prevOrder, [id]: { quantity: 1, name: item.name, price: item.price } };
      }
    });
  };

  // Remove item from order state
  const removeItem = (id) => {
    setOrder(prevOrder => {
      const existingItem = prevOrder[id];
      if (!existingItem) return prevOrder;

      const updatedOrder = { ...prevOrder };
      if (existingItem.quantity > 1) {
        updatedOrder[id].quantity -= 1;
      } else {
        delete updatedOrder[id];
      }
      return updatedOrder;
    });
  };

  const submitOrder = async () => {
    const orderData = {
      restaurantID: currentRestaurant.id,
      restaurantName: currentRestaurant.name,
      subtotal: subtotal,
      total: total,
      fee: deliveryFee,
      tax: tax,
      order: order
    };

    try {
      const response = await axios.post('http://localhost:3000/orders', orderData, {
        withCredentials: true
      });
      
      if (response.status === 201) {
        alert("Order placed!");
        setOrder({}); // Clear the cart
      }
    } catch (err) {
      console.error(err);
      alert("Failed to place order.");
    }
  };

  // Simple column styling based on your original orderform.pug
  const columnStyle = { float: 'left', padding: '10px' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Order Food</h1>
        <select value={selectedRestName} onChange={handleRestaurantChange} style={{ maxWidth: '250px', margin: 0 }}>
          {Object.keys(restaurants).map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <div style={{ color: '#6c757d', marginBottom: '20px' }}>
        Minimum Order: <strong>${currentRestaurant.min_order.toFixed(2)}</strong> | 
        Delivery Fee: <strong>${currentRestaurant.delivery_fee.toFixed(2)}</strong>
      </div>

      <div className="order-container">
        
        {/* Left Column: Categories */}
        <div style={{ width: '20%' }}>
          <h3 style={{ marginTop: 0 }}>Categories</h3>
          <ul style={{ listStyleType: 'none', padding: 0 }}>
            {Object.keys(currentRestaurant.menu).map(category => (
              <li key={category} style={{ marginBottom: '10px' }}>
                <a href={`#${category}`} style={{ color: '#495057', fontWeight: 500 }}>{category}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Middle Column: Menu Cards */}
        <div style={{ width: '55%' }}>
          {Object.entries(currentRestaurant.menu).map(([category, items]) => (
            <div key={category} style={{ marginBottom: '40px' }}>
              <h2 id={category} style={{ borderBottom: '2px solid #007bff', paddingBottom: '10px', marginTop: 0 }}>
                {category}
              </h2>
              
              <div className="menu-grid">
                {Object.entries(items).map(([id, item]) => (
                  <div key={id} className="menu-card">
                    <div>
                      <h4>{item.name}</h4>
                      <p className="desc">{item.description}</p>
                    </div>
                    <div className="menu-card-footer">
                      <span className="price-tag">${item.price.toFixed(2)}</span>
                      <button className="add-btn" onClick={() => addItem(id, item)}>+</button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          ))}
        </div>

        {/* Right Column: Order Summary Box */}
        <div style={{ width: '25%' }}>
          <div className="summary-box">
            <h3 style={{ marginTop: 0, borderBottom: '2px solid #343a40', paddingBottom: '10px' }}>Your Order</h3>
            
            {Object.keys(order).length === 0 ? (
              <p style={{ color: '#6c757d', fontStyle: 'italic' }}>Your cart is empty.</p>
            ) : (
              <div>
                {Object.entries(order).map(([id, item]) => (
                  <div key={id} className="summary-item">
                    <span style={{ flex: 1 }}>{item.quantity}x {item.name}</span>
                    <span style={{ fontWeight: 'bold', margin: '0 10px' }}>${(item.price * item.quantity).toFixed(2)}</span>
                    <button className="remove-btn" onClick={() => removeItem(id)}>X</button>
                  </div>
                ))}
              </div>
            )}
            
            <div style={{ marginTop: '20px', fontSize: '0.9rem', color: '#495057' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Subtotal:</span> <span>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Tax (13%):</span> <span>${tax.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Delivery:</span> <span>${deliveryFee.toFixed(2)}</span>
              </div>
              
              <hr style={{ border: 'none', borderTop: '1px solid #ced4da', margin: '15px 0' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold', color: '#212529', marginBottom: '20px' }}>
                <span>Total:</span> <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {subtotal >= currentRestaurant.min_order ? (
              <button 
                onClick={submitOrder} 
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  backgroundColor: '#28a745', 
                  fontSize: '1.1rem',
                  boxSizing: 'border-box' /* <-- Added this */
                }}
              >
                Submit Order
              </button>
            ) : (
              <div style={{ 
                width: '100%', 
                padding: '10px', 
                backgroundColor: '#f8d7da', 
                color: '#721c24', 
                borderRadius: '4px', 
                textAlign: 'center', 
                fontSize: '0.9rem',
                boxSizing: 'border-box' /* <-- Added this */
              }}>
                Add <strong>${(currentRestaurant.min_order - subtotal).toFixed(2)}</strong> to reach minimum order
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderForm;