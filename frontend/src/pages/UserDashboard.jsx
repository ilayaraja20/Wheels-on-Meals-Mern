import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./UserDashboard.css";

const sidebarItems = [
  { id: "profile", label: " Profile", icon: "👤" },
  { id: "bookings", label: " Table Bookings", icon: "📅" },
  { id: "room-bookings", label: "Room Bookings", icon: "🏨" },
  { id: "explore", label: "Explore", icon: "🔍" }
];

function UserDashboard() {
  const { user, logout } = useAuth();
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("profile");
  const [userBookings, setUserBookings] = useState([]);
  const [roomBookings, setRoomBookings] = useState([]);
  const [userReviews, setUserReviews] = useState([]);
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState("");

  async function fetchUserBookings() {
    try {
      const response = await fetch("http://localhost:5000/api/bookings/user", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setUserBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Error fetching bookings:", error);
    }
  }

  function formatStatusLabel(statusValue, fallbackValue = "Pending") {
    const safeStatus = String(statusValue || fallbackValue).trim().toLowerCase();
    return safeStatus.replace(/\b\w/g, (char) => char.toUpperCase());
  }

  // Fetch user bookings
  useEffect(() => {
    if (user?.id) {
      fetchUserBookings();
    }
  }, [user?.id, token]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (user?.id) {
        fetchUserBookings();
      }
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [user?.id, token]);

  // Fetch room bookings
  useEffect(() => {
    async function fetchRoomBookings() {
      try {
        const response = await fetch("http://localhost:5000/api/room-bookings/user", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        setRoomBookings(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("Error fetching room bookings:", error);
      }
    }

    if (user?.id) {
      fetchRoomBookings();
    }
  }, [user, token]);

  // Fetch user reviews
  useEffect(() => {
    async function fetchUserReviews() {
      try {
        const response = await fetch(`http://localhost:5000/api/reviews/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        setUserReviews(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("Error fetching reviews:", error);
      }
    }

    if (user?.id) {
      fetchUserReviews();
    }
  }, [user, token]);

  // Fetch only approved restaurants
  useEffect(() => {
    async function fetchRestaurants() {
      try {
        const response = await fetch("http://localhost:5000/api/restaurants?status=approved");
        const data = await response.json();
        setAllRestaurants(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("Error fetching restaurants:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchRestaurants();
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  async function handleCancelBooking(bookingId) {
    try {
      const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        setUserBookings(userBookings.filter(booking => booking._id !== bookingId));
        alert("Booking cancelled successfully!");
      }
    } catch (error) {
        console.log("Error cancelling booking:", error);
      }
  }

  async function handleDeleteReview(reviewId) {
    try {
      const response = await fetch(`http://localhost:5000/api/reviews/${reviewId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        setUserReviews(userReviews.filter(review => review._id !== reviewId));
        alert("Review deleted successfully!");
      }
    } catch (error) {
        console.log("Error deleting review:", error);
      }
  }

  async function handleCancelRoomBooking(bookingId) {
    try {
      const response = await fetch(`http://localhost:5000/api/room-bookings/${bookingId}/cancel`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        setRoomBookings(roomBookings.filter(booking => booking._id !== bookingId));
        alert("Room booking cancelled successfully!");
      }
    } catch (error) {
        console.log("Error cancelling room booking:", error);
      }
  }

  function handleGetCurrentLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const locationText = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
          setUserLocation(locationText);
          alert(`Current location: ${locationText}`);
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Unable to get your location. Please enable location access.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  }

  function handleGoToReview(booking) {
    const restaurantId =
      booking?.restaurantId && typeof booking.restaurantId === "object"
        ? booking.restaurantId._id
        : booking?.restaurantId;

    if (!restaurantId) {
      alert("Restaurant reference not found for this booking.");
      return;
    }

    navigate(`/restaurants/${restaurantId}?tab=room-booking&review=true`);
  }

  function renderProfileSection() {
    return (
      <div className="user-card">
        <div className="user-card-header">
          <h2> My Profile</h2>
        </div>
        <div className="user-profile-info">
          <div className="user-info-item">
            <span className="user-info-label">Name:</span>
            <span className="user-info-value">{user?.name || "User"}</span>
          </div>
          <div className="user-info-item">
            <span className="user-info-label">Email:</span>
            <span className="user-info-value">{user?.email}</span>
          </div>
          <div className="user-info-item">
            <span className="user-info-label">Role:</span>
            <span className="user-info-value">{user?.role}</span>
          </div>
        </div>
      </div>
    );
  }

  function renderBookingsSection() {
    return (
      <div className="user-card">
        <div className="user-card-header">
          <h2> My Bookings</h2>
        </div>
        {userBookings.length === 0 ? (
          <div className="user-empty-state">
            <div className="empty-icon"></div>
            <p>No bookings found.</p>
          </div>
        ) : (
          <div className="user-list">
            {userBookings.map((booking) => (
              <div key={booking._id} className="user-list-item">
                <div className="user-list-content">
                  <h4>{booking.customerName}</h4>
                  <div className="user-list-details">
                    <span> {booking.guests} guests</span>
                    <span> {booking.date}</span>
                    <span> {booking.time}</span>
                  </div>
                </div>
                <div className="user-list-actions">
                  {(() => {
                    const statusValue = String(booking.status || "").toLowerCase();
                    const foodStatusValue = String(booking.foodStatus || "").toLowerCase();
                    const canAddReview =
                      ["completed", "confirmed"].includes(statusValue) ||
                      ["ready", "served"].includes(foodStatusValue);

                    return (
                      <>
                  <div className="user-status-stack">
                    <div className="user-status-line">
                      <span className="user-status-label">Booking Status:</span>
                      <span className={`user-badge user-badge--${(booking.status || "pending").toLowerCase()}`}>
                        {formatStatusLabel(booking.status, "Confirmed")}
                      </span>
                    </div>
                    <div className="user-status-line">
                      <span className="user-status-label">Pre-order Status:</span>
                      <span className={`user-badge user-badge--${(booking.foodStatus || "pending").toLowerCase()}`}>
                        {formatStatusLabel(booking.foodStatus, "Ready")}
                      </span>
                    </div>
                  </div>
                  {canAddReview && (
                    <button
                      className="user-btn user-btn--primary user-btn--review"
                      onClick={() => handleGoToReview(booking)}
                    >
                      Add Review
                    </button>
                  )}
                  {(booking.status === "Pending" || booking.status === "Confirmed") && (
                    <button
                      className="user-btn user-btn--danger"
                      onClick={() => handleCancelBooking(booking._id)}
                    >
                      Cancel
                    </button>
                  )}
                      </>
                    );
                  })()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderRoomBookingsSection() {
    return (
      <div className="user-card">
        <div className="user-card-header">
          <h2> Room Bookings</h2>
        </div>
        {roomBookings.length === 0 ? (
          <div className="user-empty-state">
            <div className="empty-icon"></div>
            <p>No room bookings found.</p>
          </div>
        ) : (
          <div className="user-list">
            {roomBookings.map((booking) => (
              <div key={booking._id} className="user-list-item">
                <div className="user-list-content">
                  <h4>{booking.customerName}</h4>
                  <div className="user-list-details">
                    <span> {booking.roomType}</span>
                    <span> {new Date(booking.checkInDate).toLocaleDateString()}</span>
                    <span> {new Date(booking.checkOutDate).toLocaleDateString()}</span>
                    <span> {booking.numberofGuests} guests</span>
                    <span> ₹{booking.totalAmount}</span>
                  </div>
                  {booking.specialRequests && (
                    <p className="user-special-requests"> {booking.specialRequests}</p>
                  )}
                </div>
                <div className="user-list-actions">
                  <span className={`user-badge user-badge--${(booking.status || "pending").toLowerCase()}`}>
                    {booking.status || "Pending"}
                  </span>
                  {booking.status === "approved" && (
                    <p style={{ color: "#28a745", fontSize: "12px", marginTop: "5px" }}>
                      Approved
                    </p>
                  )}
                  {booking.status === "rejected" && booking.rejectionReason && (
                    <p style={{ color: "#dc3545", fontSize: "12px", marginTop: "5px" }}>
                      {booking.rejectionReason}
                    </p>
                  )}
                  {(booking.status === "pending" || booking.status === "approved") && (
                    <button
                      className="user-btn user-btn--danger user-btn--compact"
                      onClick={() => handleCancelRoomBooking(booking._id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderReviewsSection() {
    return (
      <div className="user-card">
        <div className="user-card-header">
          <h2> My Reviews</h2>
        </div>
        {userReviews.length === 0 ? (
          <div className="user-empty-state">
            <div className="empty-icon"></div>
            <p>No reviews yet.</p>
          </div>
        ) : (
          <div className="user-list">
            {userReviews.map((review) => (
              <div key={review._id} className="user-list-item">
                <div className="user-list-content">
                  <h4>{review.restaurantName || "Restaurant"}</h4>
                  <div className="user-rating">
                    {"⭐".repeat(Math.min(5, parseInt(review.rating) || 1))}
                  </div>
                  <p>{review.comment}</p>
                </div>
                <div className="user-list-actions">
                  <button
                    className="user-btn user-btn--danger"
                    onClick={() => handleDeleteReview(review._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderExploreSection() {
    const filteredRestaurants = allRestaurants.filter(restaurant =>
      restaurant.restaurantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="user-card">
        <div className="user-card-header">
          <h2> Explore Restaurants</h2>
        </div>
        <div className="user-search-bar">
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="user-search-input"
          />
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            className="user-location-btn"
            title="Get current location"
          >
            📍 Current Location
          </button>
        </div>
        {filteredRestaurants.length === 0 ? (
          <div className="user-empty-state">
            <div className="empty-icon"></div>
            <p>No restaurants found.</p>
          </div>
        ) : (
          <div className="user-restaurant-grid">
            {filteredRestaurants.map((restaurant) => (
              <div key={restaurant._id} className="user-restaurant-card">
                <div className="restaurant-image-container">
                  <img 
                    src={restaurant.imageUrl || "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80"}
                    alt={restaurant.restaurantName}
                    className="restaurant-image"
                  />
                </div>
                <h3>{restaurant.restaurantName}</h3>
                <p>{restaurant.cuisine}</p>
                <p> {restaurant.location}</p>
                <button
                  className="user-btn user-btn--primary"
                  onClick={() => navigate(`/restaurants/${restaurant._id}`)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderActiveSection() {
    switch (activeSection) {
      case "profile": return renderProfileSection();
      case "bookings": return renderBookingsSection();
      case "room-bookings": return renderRoomBookingsSection();
      case "explore": return renderExploreSection();
      default: return renderProfileSection();
    }
  }

  return (
    <div className="user-dashboard">
      <aside className="user-sidebar">
        <div className="user-sidebar-header">
          <div className="user-brand">
            <span className="brand-icon">🍽️</span>
            <span className="brand-text">Wheels on Meals</span>
          </div>
          <h2>User Dashboard</h2>
          <p className="user-sidebar-text">Manage your dining experience</p>
        </div>

        <div className="user-profile-box">
          <div className="user-avatar">👤</div>
          <div className="user-profile-details">
            <strong>{user?.name || "User"}</strong>
            <p>{user?.email}</p>
          </div>
        </div>

        <nav className="user-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`user-nav-btn ${activeSection === item.id ? "active" : ""}`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text">{item.label}</span>
            </button>
          ))}
        </nav>

        <button type="button" className="user-logout-btn" onClick={handleLogout}>
          <span className="nav-icon">🚪</span>
          <span className="nav-text">Logout</span>
        </button>
      </aside>

      <main className="user-main">
        <header className="user-header">
          <h1>Welcome, {user?.name || "User"}!</h1>
          <p>Manage your bookings and explore restaurants</p>
        </header>

        {renderActiveSection()}
      </main>
    </div>
  );
}

export default UserDashboard;
