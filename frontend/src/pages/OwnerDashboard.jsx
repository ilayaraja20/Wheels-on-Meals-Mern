import React, { useEffect,useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./OwnerDashboard.css";

const sidebarItems = [
  { id: "restaurant", label: "🏪 Restaurant Details", icon: "🏪" },
  { id: "menu", label: "🍽️ Add Menu", icon: "🍽️" },
  { id: "tables", label: "📅 Book Table", icon: "📅" },
  { id: "rooms", label: "🏨 Room Bookings", icon: "🏨" },
  { id: "reviews", label: "⭐ Reviews", icon: "⭐" },
  { id: "orders", label: "🛒 Online Orders", icon: "🛒" }
];

function OwnerDashboard() {
  const { user, logout } = useAuth();
  const token =localStorage.getItem("token");
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("restaurant");
  const [menuItems, setMenuItems] = useState([]);
  const [menuForm, setMenuForm] = useState({
    name: "",
    category: "",
    price: "",
    imageUrl: "",
    description: ""
  });
  const [editingMenuId , setEditingMenuId ] = useState(null);
  const [tableBookings , setTableBookings] = useState([]);
  const [roomBookings , setRoomBookings ] = useState([]);
  const [ restaurantForm , setRestaurantForm] = useState ( {
    restaurantName: "",
    cuisine : "",
    location: "",
    openingTime : "",
    closingTime : "",
    imageUrl: "",
    description : ""
  });
  const [ restaurantData , setRestaurantData] = useState(null);
  
  useEffect(() => {
  async function fetchRestaurant() {
    try {
      const response = await fetch("http://localhost:5000/api/restaurants/my-restaurant", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data) {
        setRestaurantData(data);
        setRestaurantForm({
          restaurantName: data.restaurantName || "",
          cuisine: data.cuisine || "",
          location: data.location || "",
          openingTime: data.openingTime || "",
          closingTime: data.closingTime || "",
          imageUrl: data.imageUrl || "",
          description: data.description || ""
        });
      }
    } catch (error) {
    }
  }
 async function fetchRoomBookings () {
  try{
    const response = await fetch ("http://localhost:5000/api/room-bookings/owner",{
      headers : {
        Authorization : `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      console.error('Failed to fetch room bookings:', response.status);
      setRoomBookings([]);
      return;
    }
    
    const data = await response.json();
    setRoomBookings(Array.isArray(data) ? data : []);
  }catch(error){
    console.error('Error fetching room bookings:', error);
    setRoomBookings([]);
  }
 }
  if (user?.id) {
    fetchRestaurant();
    fetchRoomBookings();
  }
}, [user]);
async function handleSaveRestaurant(event){
  event.preventDefault();
if (
  !restaurantForm.restaurantName ||
  !restaurantForm.cuisine ||
  !restaurantForm.location ||
  !restaurantForm.openingTime ||
  !restaurantForm.closingTime ||
  !restaurantForm.description
) {
  return;
}

  try {
    const method = restaurantData ? "PUT" : "POST" ;
    const url = restaurantData 
    ?"http://localhost:5000/api/restaurants/my-restaurant" 
    :"http://localhost:5000/api/restaurants";
    const response = await fetch (url,{
      method,
      headers: {
        "Content-Type":"application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        restaurantName: restaurantForm.restaurantName,
        cuisine : restaurantForm.cuisine,
        location : restaurantForm.location,
        openingTime : restaurantForm.openingTime,
        closingTime: restaurantForm.closingTime,
        imageUrl: restaurantForm.imageUrl,
        description: restaurantForm.description
      })
    });
    const data = await response.json();
    if(!response.ok){
      return;
    }
    setRestaurantData(data);
    setRestaurantForm({
      restaurantName : data.restaurantName || "",
      cuisine : data.cuisine || "",
      location: data.location || "",
      openingTime : data.openingTime || "",
      closingTime : data.closingTime || "",
      imageUrl: data.imageUrl || "",
      description : data.description || ""
    });
    alert("Restaurant details saved successfully");
  }catch(error){
  }
}

  useEffect(() =>{
    async function fetchMenuItems () {
    try{
    const response = await fetch(`http://localhost:5000/api/menu/${user.id}`,{
      headers:{
        Authorization: `Bearer ${token}`
      }
    });
    const data = await response.json();
    setMenuItems(data);
  } catch(error){
  }
}
if(user?.id){
  fetchMenuItems();
}
},[user]);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const response = await fetch(`http://localhost:5000/api/bookings/${user.id}`,{
          headers : {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await response.json();
        setTableBookings(data);
      } catch (error) {
      }
    }

    if (user?.id) {
      fetchBookings();
    }
  }, [user]);

const[ reviews , setReviews] = useState([]);

useEffect (() =>{
  async function fetchReviews () {
    try {
      if (!restaurantData?._id) return ;
      const response = await fetch (`http://localhost:5000/api/reviews/${restaurantData._id}`)
      const data = await response.json();
      if(!response.ok){
        return;
      }
      setReviews( Array.isArray(data) ? data : []);
    }catch(error){
    }
  }
  fetchReviews();
},[restaurantData]);

  const [onlineOrders, setOnlineOrders] = useState([
    { id: 1, customer: "Naveen", items: "2 Dosa, 1 Coffee", total: "260", status: "New" },
    { id: 2, customer: "Anitha", items: "1 Biryani, 1 Coke", total: "420", status: "Preparing" },
    { id: 3, customer: "Karan", items: "3 Meals Combo", total: "540", status: "Delivered" }
  ]);

  const ownerName = user?.name || "Restaurant Owner";
  const ownerEmail = user?.email || "owner@wheelsonmeals.com";

  function handleRestaurantInputChange(event){
    const {name,value} = event.target;
    setRestaurantForm({
      ...restaurantForm,
      [name] : value
    });
  }

async function handleBookingStatusChange(id, newStatus){
  try{
    const response = await fetch (`http://localhost:5000/api/bookings/${id}/status`,{
      method:"PUT",
      headers : {
        "Content-Type" : "application/json",
        Authorization: `Bearer ${token}`
      },
      body : JSON.stringify({status:newStatus})
    });
    if(!response.ok){
      return;
    }
    const updatedBooking = await response.json ();
    const updatedBookings = tableBookings.map((booking) => booking._id ===id ? updatedBooking : booking );
    setTableBookings(updatedBookings);
  }catch(error){
  }
}

  function handleMenuInputChange(event) {
    const { name, value } = event.target;
    setMenuForm({
      ...menuForm,
      [name]: value
    });
  }


  async function handleAddMenuItem(event) {
    event.preventDefault();

    if (!menuForm.name || !menuForm.category || !menuForm.price || !menuForm.description) {
      return;
    }
    const normalizedImageUrl = menuForm.imageUrl.trim()
    ?(menuForm.imageUrl.startsWith("/")? menuForm.imageUrl : `/${menuForm.imageUrl}`)
    : "";
    const isEditing = Boolean(editingMenuId);
    const url = isEditing
    ? `http://localhost:5000/api/menu/item/${editingMenuId}`
    : "http://localhost:5000/api/menu";
    const method = isEditing ? "PUT" : "POST" ;
  try{
    const response = await fetch(url,{
      method,
      headers:{
        "Content-Type":"application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
     
      name: menuForm.name,
      category: menuForm.category,
      price: Number (menuForm.price),
      imageUrl: normalizedImageUrl,
      description: menuForm.description
      })
    });
  const savedItem = await response.json();
if(!response.ok){
  return ;
}
if(isEditing) {
  setMenuItems((prev) =>
    prev.map((item) => (item._id === editingMenuId ? savedItem : item ))
  );
}else{
  setMenuItems((prev) => [savedItem, ...prev]);
}
    setMenuForm({
      name: "",
      category: "",
      price: "",
      imageUrl: "",
      description: ""
    });
    setEditingMenuId(null);
  } catch(error){
  }
}
function handleStartEditMenu(item){
  setEditingMenuId(item._id);
  setMenuForm({
    name: item.name || "",
    category : item.category || "",
    price: item.price || "",
    imageUrl : item.imageUrl || "",
    description : item.description || ""
  });
}
function handleCancelEditMenu(){
  setEditingMenuId(null);
  setMenuForm({
    name:"",
    category:"",
    price:"",
    imageUrl:"",
    description: "",
  });
}
async function handleToggleAvailability(menuId, nextAvailability){
try{
const response = 
await fetch(`http://localhost:5000/api/menu/item/${menuId}/availability`,{
        method :"PUT",
        headers : {
          "Content-Type" : "application/json",
          Authorization : `Bearer ${token}`
        },
        body: JSON.stringify({ isAvailable : nextAvailability})
      });
      const updatedItem = await response.json();
      if(!response.ok){
        return;
      }
      setMenuItems((prev) =>
        prev.map((item) => (item._id) === menuId ? updatedItem :item)
      );
  }catch(error){
  }
}

  function changeOrderStatus(id, newStatus) {
    const updatedOrders = onlineOrders.map((order) => {
      if (order.id === id) {
        return { ...order, status: newStatus };
      }
      return order;
    });

    setOnlineOrders(updatedOrders);
  }
async function handleFoodStatusChange ( id , newFoodStatus ){
  try {
    const response = await fetch (`http://localhost:5000/api/bookings/${id}/food-status`,{
      method : "PUT",
      headers : {
        "Content-Type" : "application/json",
        Authorization : `Bearer ${token}`
      },
      body: JSON.stringify({foodStatus : newFoodStatus})
  });
  const updatedBooking = await response.json();
  if(!response.ok){
    return;
  }
  const updatedBookings = tableBookings.map((booking) =>
  booking._id === id ? updatedBooking : booking 
  );
  setTableBookings(updatedBookings);
}catch(error){
}
}
 async function handleApproveRoomBooking(bookingId) {
  try {
    const response = await fetch(`http://localhost:5000/api/room-bookings/${bookingId}/approve`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    });
 
    const updatedBooking = await response.json();
    if (!response.ok) {
      return;
    }
 
    const updatedBookings = roomBookings.map((booking) =>
      booking._id === bookingId ? updatedBooking : booking
    );
    setRoomBookings(updatedBookings);
  } catch (error) {
  }
}
 
async function handleRejectRoomBooking(bookingId) {
  try {
    const rejectionReason = prompt("Please enter rejection reason:");
    if (!rejectionReason) return;
 
    const response = await fetch(`http://localhost:5000/api/room-bookings/${bookingId}/reject`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ rejectionReason })
    });
 
    const updatedBooking = await response.json();
    if (!response.ok) {
      return;
    }
 
    const updatedBookings = roomBookings.map((booking) =>
      booking._id === bookingId ? updatedBooking : booking
    );
    setRoomBookings(updatedBookings);
  } catch (error) {
  }
}
    function handleLogout() {
    logout();
    navigate("/login");
  }
  function renderRestaurantSection (){
    return (
      
      <div className="owner-content-grid">
        <div className="owner-card">
          <div className="owner-card-header">
            <div>
              <p className="owner-label">Restaurant Profile</p>
              <h2>{restaurantData ? "update restaurant details" : "Add restaurant details"}</h2>
            </div>
          </div>
          <form className="owner-form" onSubmit={handleSaveRestaurant}>
            <input
            type="text"
            name="restaurantName"
            placeholder="Resturant name"
            value={restaurantForm.restaurantName}
            onChange={handleRestaurantInputChange}
            />
            <input 
            type="text"
            name="cuisine"
            placeholder="Cusinie type"
            value={restaurantForm.cuisine}
            onChange={handleRestaurantInputChange}
            />
            <input 
            type="text"
            name="location"
            placeholder="Location"
            value={restaurantForm.location}
            onChange={handleRestaurantInputChange}
            />
           <input 
            type="text"
            name="openingTime"
            placeholder="Opening time"
            value={restaurantForm.openingTime}
            onChange={handleRestaurantInputChange}
            />
            <input 
            type="text"
            name="closingTime"
            placeholder="closing time"
            value={restaurantForm.closingTime}
            onChange={handleRestaurantInputChange}
            />
            <input
            type="text"
            name="imageUrl"
            placeholder="Restaurant image URL"
            value={restaurantForm.imageUrl}
            onChange={handleRestaurantInputChange}
            />
            <textarea
            name="description"
            placeholder="Restaurant description"
            value={restaurantForm.description}
            onChange={handleRestaurantInputChange}
            rows = "4"
            />
            <button type="submit" className="owner-primary-btn">
              {restaurantData ? "Update Restaurant" : "Save Restaurant"}
            </button>
          </form>
        </div>
      
      <div className="owner-card">
          <div className="owner-card-header">
            <div>
              <p className="owner-label">Current Restaurant</p>
              <h2>Restaurant details</h2>
              </div>
              </div>
              {restaurantData ? (
                <div className="owner-list">
                  <div className="owner-list-item">
                    <div>
              <strong>{restaurantData.restaurantName}</strong>
              <p>{restaurantData.cuisine}</p>
              <p>{restaurantData.location}</p>
              <p>{restaurantData.openingTime} - {restaurantData.closingTime}</p>
              <p>{restaurantData.imageUrl || "No image added yet"}</p>
              <p>{restaurantData.description}</p>
            </div>
          </div>
      </div>
      ) : ( 
        <p>No restaurant details added yet ..</p>
      )}
      </div>
      </div>
    );
  }
  function renderMenuSection() {
    return (
      <div className="owner-content-grid">
        <div className="owner-card">
          <div className="owner-card-header">
            <div>
              <p className="owner-label">Menu Management</p>
              <h2>{editingMenuId ? "Edit menu item ": "Add menu item"}</h2>
            </div>
          </div>

          <form className="owner-form" onSubmit={handleAddMenuItem}>
            <input
              type="text"
              name="name"
              placeholder="Item name"
              value={menuForm.name}
              onChange={handleMenuInputChange}
            />
            <input
              type="text"
              name="category"
              placeholder="Category"
              value={menuForm.category}
              onChange={handleMenuInputChange}
            />
            <input
              type="number"
              name="price"
              placeholder="Price"
              value={menuForm.price}
              onChange={handleMenuInputChange}
            />
            <input 
            type="text"
            name="imageUrl"
            placeholder="Menu image Url(ex:/images/idli.jpg)"
            value={menuForm.imageUrl}
            onChange={handleMenuInputChange}
            />
            <textarea
              name="description"
              placeholder="Description"
              value={menuForm.description}
              onChange={handleMenuInputChange}
              rows="4"
            />
            <button type="submit" className="owner-primary-btn">
             {editingMenuId ? "Update menu" : "Upload Menu"}
            </button>
            {editingMenuId && (
              <button
              type="button"
              className="owner-secondary-btn"
              onClick={handleCancelEditMenu}>
                Cancel Edit 
              </button>
            )}
          </form>
        </div>

        <div className="owner-card">
          <div className="owner-card-header">
            <div>
              <p className="owner-label">Current Menu</p>
              <h2>Uploaded items</h2>
            </div>
          </div>

          <div className="owner-list">
            {menuItems.map((item) => (
              <div className="owner-list-item" key={item._id}>
                <div>
                  <img 
                  className="owner-menu-image"
                  src={item.imageUrl || "/images/menu-fallback.jpg"}
                  alt={item.name}
                  onError={(event)=>{
                    event.currentTarget.src = "/images/menu-fallback.jpg";
                  }}
                  />
                  <strong>{item.name}</strong>
                  <p>{item.category}</p>
                  <p>{item.description}</p>
                </div>
                <div className="owner-item-actions">
                  <span className="owner-badge">Rs.{item.price}</span>
                <span className={`owner-menu-status ${item.isAvailable === false ? "out" : "in"}`}>
                  {item.isAvailable === false ? "Out of Stock" : "Available"}
                </span>
              <button
              type="button"
              className="owner-secondary-btn"
              onClick={ () => handleToggleAvailability(item._id, item.isAvailable === false )}>
                {item.isAvailable === false ? "Mark Available" : "Mark Out of Stock"}
              </button>
              <button 
              type="button"
              className= "owner-secondary-btn"
              onClick={() => handleStartEditMenu(item)}
              >
                Edit 
              </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

function renderTableSection() {
  return (
    <div className="owner-content-grid owner-content-grid--single">
      <div className="owner-card">
        <div className="owner-card-header">
          <div>
            <p className="owner-label">Booking List</p>
            <h2>Customer reservations</h2>
          </div>
        </div>

        <div className="owner-list">
          {tableBookings.map((booking) => (
            <div className="owner-list-item" key={booking._id}>
              <div>
                <strong> Name :{booking.customerName}</strong>
                <p>Guests :{booking.guests}</p>
                <p> Date :{booking.date}</p>
                <p> Time :{booking.time}</p>
                {booking.orderedItems && booking.orderedItems.length> 0 ? (
                  <div className="owner-preorder">
                  <p className="owner-preorder-title">Pre-Order Items</p>
                  {booking.orderedItems.map((item) =>(
                    <p key={item.menuItemId} className="owner-preorder-item">
                      {item.name} * {item.quantity} = Rs . {item.price} * {item.quantity}
                    </p>
                  ))}
                  <p className="owner-preorder-total">
                    Total Amount : Rs.{booking.totalAmount || 0 }
                  </p>
                  </div>
                ) : ( 
                  <p className="owner-preorder-empty">No pre-order items </p>
                )}
      <div className="owner-food-status-block">
        <p className="owner-food-status-label">
          Food Status : <span className="owner-food-status-value">
            {booking.foodStatus || "Pending"}
          </span>
        </p>
        <select className="owner-food-status-select"
        value={booking.foodStatus||"Pending "}
        onChange={(event) => handleFoodStatusChange(booking._id , event.target.value)}>
          <option value ="Pending">Pending</option>
          <option value = "Preparing">Preparing </option>
          <option value = "Ready">Ready </option>
          <option value = "Served">Served</option>
        </select>
        </div>
              </div>
              <span className={`owner-badge owner-badge--${(booking.status || "pending" ).toLowerCase()}`}>
                {booking.status || "Pending"}
              </span>
              <select
              value={booking.status || "Pending"}
              onChange={(event) => handleBookingStatusChange(booking._id , event.target.value)}
              style={{marginTop:"5px" , padding:"8px", borderRadius:"8px"}}>
                <option value="Pending">Pending</option>
                <option value= "confirmed">Confrimed</option>
                <option value= "cancelled">Cancelled </option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
  
function renderRoomSection() {
  return (
    <div className="owner-content-grid owner-content-grid--single">
      <div className="owner-card">
        <div className="owner-card-header">
          <div>
            <p className="owner-label">Room Bookings</p>
            <h2>Customer room reservations</h2>
          </div>
        </div>
 
        <div className="owner-list">
          {roomBookings.map((booking) => (
            <div className="owner-list-item" key={booking._id}>
              <div>
                <strong>Name: {booking.customerName}</strong>
                <p>Email: {booking.customerEmail}</p>
                <p>Phone: {booking.customerPhone}</p>
                <p>Room Type: {booking.roomType}</p>
                <p>Check-in: {new Date(booking.checkInDate).toLocaleDateString()}</p>
                <p>Check-out: {new Date(booking.checkOutDate).toLocaleDateString()}</p>
                <p>Guests: {booking.numberOfGuests}</p>
                <p>Total Amount: ₹{booking.totalAmount}</p>
                {booking.specialRequests && (
                  <p>Special Requests: {booking.specialRequests}</p>
                )}
              </div>
              <div>
                <span className={`owner-badge owner-badge--${(booking.status || "pending").toLowerCase()}`}>
                  {booking.status || "Pending"}
                </span>
                {booking.status === "pending" && (
                  <div style={{ marginTop: "10px" }}>
                    <button
                      onClick={() => handleApproveRoomBooking(booking._id)}
                      style={{
                        backgroundColor: "#28a745",
                        color: "white",
                        border: "none",
                        padding: "8px 12px",
                        borderRadius: "4px",
                        marginRight: "5px",
                        cursor: "pointer"
                      }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectRoomBooking(booking._id)}
                      style={{
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        padding: "8px 12px",
                        borderRadius: "4px",
                        cursor: "pointer"
                      }}
                    >
                      Reject
                    </button>
                  </div>
                )}
                {booking.status === "approved" && (
                  <p style={{ color: "#28a745", marginTop: "5px" }}>
                    ✓ Approved on {new Date(booking.approvedAt).toLocaleDateString()}
                  </p>
                )}
                {booking.status === "rejected" && booking.rejectionReason && (
                  <p style={{ color: "#dc3545", marginTop: "5px" }}>
                    ✗ Rejected: {booking.rejectionReason}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
  function renderReviewSection() {
    return (
      <div>
        <h2>⭐ Customer Reviews</h2>
        {reviews.length === 0 ? (
          <div className="empty-state-inline">
            <div className="empty-icon-inline">⭐</div>
            <h3>No reviews yet</h3>
            <p>Customers haven't left any reviews yet.</p>
          </div>
        ) : (
          <div className="reviews-grid-inline">
            {reviews.map((review) => (
              <div key={review._id} className="review-card-inline">
                <div className="review-header-inline">
                  <div className="review-author-inline">
                    <strong>{review.userName || 'Anonymous'}</strong>
                    <div className="review-rating-inline">
                      {'⭐'.repeat(review.rating)}
                    </div>
                  </div>
                  <div className="review-date-inline">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="review-comment-inline">
                  {review.comment}
                </div>
                <div className="review-actions-inline">
                  <span className="rating-badge-inline">
                    {review.rating}/5
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderOrdersSection() {
    return (
      <div className="owner-card">
        <div className="owner-card-header">
          <div>
            <p className="owner-label">Online Orders</p>
            <h2>Placed by customers</h2>
          </div>
        </div>

        <div className="owner-list">
          {onlineOrders.map((order) => (
            <div className="owner-list-item" key={order.id}>
              <div>
                <strong>{order.customer}</strong>
                <p>{order.items}</p>
                <p>Total: Rs. {order.total}</p>
              </div>
              <div className="owner-order-actions">
                <span className={`owner-badge owner-badge--${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
                <select
                  value={order.status}
                  onChange={(event) => changeOrderStatus(order.id, event.target.value)}
                >
                  <option value="New">New</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  function renderActiveSection() {
    if (activeSection === "restaurant"){
      return renderRestaurantSection();
    }
    if (activeSection === "menu") {
      return renderMenuSection();
    }

    if (activeSection === "tables") {
      return renderTableSection();
    }
    if (activeSection === "rooms") {
      return renderRoomSection();
    }

    if (activeSection === "reviews") {
      return renderReviewSection();
    }

    return renderOrdersSection();
  }

  return (
    <div className="owner-dashboard">
      {/* Sidebar */}
      <div className="owner-sidebar">
        <div className="owner-profile">
          <div className="owner-avatar">👨‍💼</div>
          <div className="owner-info">
            <h3>{ownerName || 'Owner'}</h3>
            <p>{ownerEmail || 'owner@example.com'}</p>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        
        <div className="sidebar-footer">
          <button 
            onClick={handleLogout}
            className="btn btn-logout"
          >
            🚪 Logout
          </button>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="owner-main-content">
        <div className="content-header-inline">
          <h1>🏪 Owner Dashboard</h1>
          <p>Manage your restaurant, menu, bookings, and reviews</p>
        </div>
        
        <div className="content-section-inline">
          {renderActiveSection()}
        </div>
      </div>
    </div>
  );
}

export default OwnerDashboard;
