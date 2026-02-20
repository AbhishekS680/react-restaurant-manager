import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const Profile = () => {
  const { id } = useParams(); // Grabs the user ID from the URL
  const [profileData, setProfileData] = useState(null);
  const [ownProfile, setOwnProfile] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/users/${id}`, {
          withCredentials: true // Need this to prove who we are for privacy checks
        });
        setProfileData(response.data.user);
        setOwnProfile(response.data.ownProfile);
      } catch (err) {
        if (err.response && err.response.status === 403) {
          setError("Forbidden: You cannot access this profile because it is private.");
        } else if (err.response && err.response.status === 404) {
          setError("User not found.");
        } else {
          setError("An error occurred while loading the profile.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]); // Re-run if the URL ID changes

  const togglePrivacy = async () => {
    try {
      const newPrivacyStatus = !profileData.privacy;
      const response = await axios.post(
        `http://localhost:3000/users/${id}/privacy`,
        { privacy: newPrivacyStatus },
        { withCredentials: true }
      );

      if (response.data.success) {
        // Update our local state so the UI reflects the change immediately
        setProfileData({ ...profileData, privacy: response.data.privacy });
      }
    } catch (err) {
      console.error("Failed to update privacy", err);
      alert("Could not update privacy settings.");
    }
  };

  if (loading) return <p>Loading profile...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!profileData) return null;

  return (
    <div>
      <h1>{profileData.username}'s User Profile</h1>
      
      <p>
        <strong>Privacy Mode: </strong>
        {profileData.privacy ? "Private" : "Public"}
      </p>

      {/* Conditionally render the privacy toggle button [cite: 33, 34] */}
      {ownProfile && (
        <div style={{ marginBottom: '20px' }}>
          <span>Change your Privacy Mode: </span>
          <button onClick={togglePrivacy}>
            Change to {profileData.privacy ? "Public" : "Private"}
          </button>
        </div>
      )}

      <hr />
      
      <h3>Order History</h3>
      {profileData.orderHistory && profileData.orderHistory.length > 0 ? (
        <ul>
          {profileData.orderHistory.map(order => (
            <li key={order.id}>
              <Link to={`/orders/${order.id}`}>
                Order #{order.id} - {order.restaurantName}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>There is no order history for this user.</p>
      )}
    </div>
  );
};

export default Profile;