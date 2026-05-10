import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const sectionItems = [
  { id: "overview", label: "Overview" },
  { id: "restaurants", label: "Restaurants" },
  { id: "table-bookings", label: "Table Bookings" },
  { id: "room-bookings", label: "Room Bookings" },
  { id: "reviews", label: "Reviews" },
  { id: "activity", label: "Activity" },
  { id: "alerts", label: "Alerts" }
];

function AdminDashboard() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [activeSection, setActiveSection] = useState("overview");
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState(null);
  const [pendingRestaurants, setPendingRestaurants] = useState([]);
  const [approvedRestaurants, setApprovedRestaurants] = useState([]);
  const [rejectedRestaurants, setRejectedRestaurants] = useState([]);
  const [tableBookings, setTableBookings] = useState([]);
  const [roomBookings, setRoomBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activity, setActivity] = useState([]);
  const [alerts, setAlerts] = useState({
    stalePendingRestaurants: [],
    highCancellationOwners: [],
    lowRatedRestaurants: []
  });

  const token = localStorage.getItem("token");

  const fetchWithToken = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }
    return data;
  };

  const fetchAdminProfile = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setAdmin(user);
    } catch (error) {
      setAdmin(null);
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [
        overviewData,
        pendingData,
        approvedData,
        rejectedData,
        tableBookingData,
        roomBookingData,
        reviewsData,
        activityData,
        alertsData
      ] = await Promise.all([
        fetchWithToken("http://localhost:5000/api/admin/overview"),
        fetchWithToken("http://localhost:5000/api/admin/restaurants/pending"),
        fetchWithToken("http://localhost:5000/api/admin/restaurants/approved"),
        fetchWithToken("http://localhost:5000/api/admin/restaurants/rejected"),
        fetchWithToken("http://localhost:5000/api/admin/bookings/table?limit=50"),
        fetchWithToken("http://localhost:5000/api/admin/bookings/room?limit=50"),
        fetchWithToken("http://localhost:5000/api/admin/reviews?limit=50"),
        fetchWithToken("http://localhost:5000/api/admin/activity"),
        fetchWithToken("http://localhost:5000/api/admin/alerts")
      ]);

      setOverview(overviewData);
      setPendingRestaurants(Array.isArray(pendingData) ? pendingData : []);
      setApprovedRestaurants(Array.isArray(approvedData) ? approvedData : []);
      setRejectedRestaurants(Array.isArray(rejectedData) ? rejectedData : []);
      setTableBookings(Array.isArray(tableBookingData) ? tableBookingData : []);
      setRoomBookings(Array.isArray(roomBookingData) ? roomBookingData : []);
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      setActivity(Array.isArray(activityData) ? activityData : []);
      setAlerts(alertsData || {
        stalePendingRestaurants: [],
        highCancellationOwners: [],
        lowRatedRestaurants: []
      });
    } catch (error) {
      console.error("Dashboard load error:", error);
      alert(error.message || "Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminProfile();
    fetchDashboardData();
  }, []);

  const handleApprove = async (restaurantId) => {
    try {
      await fetchWithToken(`http://localhost:5000/api/admin/restaurants/${restaurantId}/approve`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });
      await fetchDashboardData();
      alert("Restaurant approved successfully");
    } catch (error) {
      alert(error.message || "Failed to approve restaurant");
    }
  };

  const handleReject = async (restaurantId) => {
    const rejectedReason = prompt("Enter rejection reason:");
    if (!rejectedReason) return;

    try {
      await fetchWithToken(`http://localhost:5000/api/admin/restaurants/${restaurantId}/reject`, {
        method: "PUT",
        body: JSON.stringify({ rejectedReason })
      });
      await fetchDashboardData();
      alert("Restaurant rejected successfully");
    } catch (error) {
      alert(error.message || "Failed to reject restaurant");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    const shouldDelete = window.confirm("Delete this review?");
    if (!shouldDelete) return;

    try {
      await fetchWithToken(`http://localhost:5000/api/admin/reviews/${reviewId}`, {
        method: "DELETE"
      });
      setReviews((prev) => prev.filter((review) => review._id !== reviewId));
      alert("Review deleted");
    } catch (error) {
      alert(error.message || "Failed to delete review");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const renderRestaurantCard = (restaurant, includeActions = false) => (
    <div key={restaurant._id} className="admin-restaurant-card">
      <img
        src={restaurant.imageUrl || "https://picsum.photos/seed/restaurant/360/220"}
        alt={restaurant.restaurantName}
        className="admin-restaurant-image"
      />
      <div className="admin-restaurant-body">
        <h3>{restaurant.restaurantName}</h3>
        <p><strong>Owner:</strong> {restaurant.ownerId?.name || "N/A"}</p>
        <p><strong>Email:</strong> {restaurant.ownerId?.email || "N/A"}</p>
        <p><strong>Cuisine:</strong> {restaurant.cuisine}</p>
        <p><strong>Location:</strong> {restaurant.location}</p>
        <p><strong>Status:</strong> {restaurant.approvalStatus}</p>
        {restaurant.rejectedReason && (
          <p className="admin-rejected-reason"><strong>Reason:</strong> {restaurant.rejectedReason}</p>
        )}

        {includeActions && (
          <div className="admin-restaurant-actions">
            <button className="admin-btn admin-btn-success" onClick={() => handleApprove(restaurant._id)}>
              Approve
            </button>
            <button className="admin-btn admin-btn-danger" onClick={() => handleReject(restaurant._id)}>
              Reject
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderOverview = () => {
    if (!overview) return null;

    return (
      <div className="admin-overview-grid">
        <div className="admin-metric-card">
          <h4>Restaurants</h4>
          <p>Total: {overview.restaurants.total}</p>
          <p>Pending: {overview.restaurants.pending}</p>
          <p>Approved: {overview.restaurants.approved}</p>
          <p>Rejected: {overview.restaurants.rejected}</p>
        </div>

        <div className="admin-metric-card">
          <h4>Table Bookings</h4>
          <p>Total: {overview.tableBookings.total}</p>
          <p>Pending: {overview.tableBookings.pending}</p>
          <p>Confirmed: {overview.tableBookings.confirmed}</p>
          <p>Cancelled: {overview.tableBookings.cancelled}</p>
          <p>Ready: {overview.tableBookings.readyPreOrders}</p>
          <p>Served: {overview.tableBookings.servedPreOrders}</p>
        </div>

        <div className="admin-metric-card">
          <h4>Room Bookings</h4>
          <p>Total: {overview.roomBookings.total}</p>
          <p>Pending: {overview.roomBookings.pending}</p>
          <p>Approved: {overview.roomBookings.approved}</p>
          <p>Rejected: {overview.roomBookings.rejected}</p>
          <p>Cancelled: {overview.roomBookings.cancelled}</p>
        </div>

        <div className="admin-metric-card">
          <h4>Reviews & Users</h4>
          <p>Total Reviews: {overview.reviews.total}</p>
          <p>Avg Rating: {overview.reviews.averageRating}</p>
          <p>Users: {overview.users.users}</p>
          <p>Owners: {overview.users.owners}</p>
        </div>

        <div className="admin-metric-card admin-metric-card-wide">
          <h4>Revenue Snapshot</h4>
          <p>Table Bookings: Rs. {overview.revenue.table}</p>
          <p>Room Bookings: Rs. {overview.revenue.room}</p>
          <p><strong>Total: Rs. {overview.revenue.total}</strong></p>
        </div>
      </div>
    );
  };

  const renderRestaurants = () => (
    <div>
      <h3>Pending Restaurants</h3>
      <div className="admin-card-grid">
        {pendingRestaurants.length === 0 ? <p>No pending restaurants.</p> : pendingRestaurants.map((restaurant) => renderRestaurantCard(restaurant, true))}
      </div>

      <h3 className="admin-subsection-title">Approved Restaurants</h3>
      <div className="admin-card-grid">
        {approvedRestaurants.length === 0 ? <p>No approved restaurants.</p> : approvedRestaurants.map((restaurant) => renderRestaurantCard(restaurant))}
      </div>

      <h3 className="admin-subsection-title">Rejected Restaurants</h3>
      <div className="admin-card-grid">
        {rejectedRestaurants.length === 0 ? <p>No rejected restaurants.</p> : rejectedRestaurants.map((restaurant) => renderRestaurantCard(restaurant))}
      </div>
    </div>
  );

  const renderTableBookings = () => (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Restaurant</th>
            <th>Owner</th>
            <th>Status</th>
            <th>Food Status</th>
            <th>Total</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {tableBookings.map((booking) => (
            <tr key={booking._id}>
              <td>{booking.customerName}</td>
              <td>{booking.restaurantId?.restaurantName || "N/A"}</td>
              <td>{booking.ownerId?.name || "N/A"}</td>
              <td>{booking.status}</td>
              <td>{booking.foodStatus}</td>
              <td>Rs. {booking.totalAmount || 0}</td>
              <td>{new Date(booking.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {tableBookings.length === 0 && <p>No table bookings found.</p>}
    </div>
  );

  const renderRoomBookings = () => (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Restaurant</th>
            <th>Room Type</th>
            <th>Status</th>
            <th>Total</th>
            <th>Check In</th>
            <th>Check Out</th>
          </tr>
        </thead>
        <tbody>
          {roomBookings.map((booking) => (
            <tr key={booking._id}>
              <td>{booking.customerName}</td>
              <td>{booking.restaurantId?.restaurantName || "N/A"}</td>
              <td>{booking.roomType}</td>
              <td>{booking.status}</td>
              <td>Rs. {booking.totalAmount || 0}</td>
              <td>{booking.checkInDate}</td>
              <td>{booking.checkOutDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {roomBookings.length === 0 && <p>No room bookings found.</p>}
    </div>
  );

  const renderReviews = () => (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Restaurant</th>
            <th>Rating</th>
            <th>Comment</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => (
            <tr key={review._id}>
              <td>{review.userName || review.userId?.name || "User"}</td>
              <td>{review.restaurantId?.restaurantName || "Restaurant"}</td>
              <td>{review.rating}</td>
              <td>{review.comment}</td>
              <td>{new Date(review.createdAt).toLocaleDateString()}</td>
              <td>
                <button
                  className="admin-btn admin-btn-danger admin-btn-small"
                  onClick={() => handleDeleteReview(review._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {reviews.length === 0 && <p>No reviews found.</p>}
    </div>
  );

  const renderActivity = () => (
    <div className="admin-activity-list">
      {activity.length === 0 ? (
        <p>No activity found.</p>
      ) : (
        activity.map((item, index) => (
          <div key={`${item.type}-${index}`} className="admin-activity-item">
            <h4>{item.title}</h4>
            <p>{item.description}</p>
            <small>{new Date(item.timestamp).toLocaleString()}</small>
          </div>
        ))
      )}
    </div>
  );

  const renderAlerts = () => (
    <div className="admin-alert-grid">
      <div className="admin-alert-card">
        <h4>Stale Pending Restaurants (&gt;48h)</h4>
        {alerts.stalePendingRestaurants?.length ? (
          alerts.stalePendingRestaurants.map((restaurant) => (
            <p key={restaurant._id}>
              {restaurant.restaurantName} - {restaurant.ownerId?.name}
            </p>
          ))
        ) : (
          <p>No stale pending approvals.</p>
        )}
      </div>

      <div className="admin-alert-card">
        <h4>High Cancellation Owners</h4>
        {alerts.highCancellationOwners?.length ? (
          alerts.highCancellationOwners.map((owner) => (
            <p key={owner.ownerId}>
              {owner.ownerName} - {owner.cancelledCount} cancellations
            </p>
          ))
        ) : (
          <p>No high cancellation owners.</p>
        )}
      </div>

      <div className="admin-alert-card">
        <h4>Low Rated Restaurants</h4>
        {alerts.lowRatedRestaurants?.length ? (
          alerts.lowRatedRestaurants.map((restaurant) => (
            <p key={restaurant.restaurantId}>
              {restaurant.restaurantName} - {restaurant.avgRating}/5
            </p>
          ))
        ) : (
          <p>No low-rated restaurants.</p>
        )}
      </div>
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case "overview":
        return renderOverview();
      case "restaurants":
        return renderRestaurants();
      case "table-bookings":
        return renderTableBookings();
      case "room-bookings":
        return renderRoomBookings();
      case "reviews":
        return renderReviews();
      case "activity":
        return renderActivity();
      case "alerts":
        return renderAlerts();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <h3>{admin?.name || "Admin"}</h3>
          <p>{admin?.email || "admin@example.com"}</p>
        </div>

        <nav className="admin-nav">
          {sectionItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-btn ${activeSection === item.id ? "active" : ""}`}
              onClick={() => setActiveSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button className="admin-btn admin-btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>Admin Monitoring Dashboard</h1>
          <p>Monitor approvals, bookings, reviews, and operational alerts</p>
          <button className="admin-btn admin-btn-refresh" onClick={fetchDashboardData}>
            Refresh Data
          </button>
        </header>

        {loading ? <div className="admin-loading">Loading dashboard...</div> : renderActiveSection()}
      </main>
    </div>
  );
}

export default AdminDashboard;
