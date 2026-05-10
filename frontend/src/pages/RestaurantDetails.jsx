import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./RestaurantDetails.css";

function RestaurantDetails() {
  const { id } = useParams();
  const location = useLocation();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [menuSearch, setMenuSearch] = useState("");
  const [activeTab, setActiveTab] = useState("menu");
  const [cartMessage, setCartMessage] = useState("");
  const [canSubmitReview, setCanSubmitReview] = useState(false);
  const [reviewLockMessage, setReviewLockMessage] = useState(
    "Complete a table booking or room booking to submit your review."
  );

  const [bookingForm, setBookingForm] = useState({
    customerName: "",
    guests: "",
    date: "",
    time: ""
  });

  const [roomBookingForm, setRoomBookingForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    roomType: "",
    checkInDate: "",
    checkOutDate: "",
    numberOfGuests: "",
    specialRequests: ""
  });

  const [reviewForm, setReviewForm] = useState({
    rating: "",
    comment: ""
  });

  const normalizeId = (value) => {
    if (!value) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object" && value._id) return String(value._id);
    return String(value);
  };

  const filteredMenuItems = menuItems.filter((item) =>
    `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(menuSearch.toLowerCase())
  );

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get("tab");
    const openReview = params.get("review");

    if (tab && ["menu", "booking", "room-booking"].includes(tab)) {
      setActiveTab(tab);
      return;
    }

    if (openReview === "true") {
      setActiveTab("room-booking");
    }
  }, [location.search]);

  function handleBookingInputChange(event) {
    const { name, value } = event.target;
    setBookingForm((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  function handleRoomBookingInputChange(event) {
    const { name, value } = event.target;
    setRoomBookingForm((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  function handleReviewInputChange(event) {
    const { name, value } = event.target;
    setReviewForm((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  function handleAddToPreOrder(item) {
    const existingItem = selectedItems.find((selected) => selected.menuItemId === item._id);

    if (existingItem) {
      const updatedItems = selectedItems.map((selected) =>
        selected.menuItemId === item._id
          ? { ...selected, quantity: selected.quantity + 1 }
          : selected
      );
      setSelectedItems(updatedItems);
      setCartMessage(`${item.name} quantity updated in cart.`);
    } else {
      setSelectedItems((prev) => [
        ...prev,
        {
          menuItemId: item._id,
          name: item.name,
          price: item.price,
          quantity: 1
        }
      ]);
      setCartMessage(`${item.name} added to cart.`);
    }

    setTimeout(() => setCartMessage(""), 2500);
  }

  function handleRemoveFromPreOrder(menuItemId) {
    const existingItem = selectedItems.find((item) => item.menuItemId === menuItemId);
    if (!existingItem) return;

    if (existingItem.quantity === 1) {
      setSelectedItems((prev) => prev.filter((item) => item.menuItemId !== menuItemId));
    } else {
      setSelectedItems((prev) =>
        prev.map((item) =>
          item.menuItemId === menuItemId ? { ...item, quantity: item.quantity - 1 } : item
        )
      );
    }
  }

  async function checkReviewEligibility(restaurantId) {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token || user.role !== "user") {
      setCanSubmitReview(false);
      setReviewLockMessage("Login as a user account to submit a review.");
      return;
    }

    try {
      const [tableResponse, roomResponse] = await Promise.all([
        fetch("http://localhost:5000/api/bookings/user", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch("http://localhost:5000/api/room-bookings/user", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const tableBookings = tableResponse.ok ? await tableResponse.json() : [];
      const roomBookings = roomResponse.ok ? await roomResponse.json() : [];

      const hasCompletedTableBooking =
        Array.isArray(tableBookings) &&
        tableBookings.some((booking) => {
          const isSameRestaurant =
            normalizeId(booking.restaurantId) === normalizeId(restaurantId);
          const status = String(booking.status || "").toLowerCase();
          const foodStatus = String(booking.foodStatus || "").toLowerCase();
          return isSameRestaurant && (status === "completed" || foodStatus === "served");
        });

      const hasApprovedRoomBooking =
        Array.isArray(roomBookings) &&
        roomBookings.some((booking) => {
          const restaurantValue =
            booking.restaurantId && typeof booking.restaurantId === "object"
              ? booking.restaurantId._id
              : booking.restaurantId;
          return (
            normalizeId(restaurantValue) === normalizeId(restaurantId) &&
            String(booking.status || "").toLowerCase() === "approved"
          );
        });

      const eligible = hasCompletedTableBooking || hasApprovedRoomBooking;
      setCanSubmitReview(eligible);
      setReviewLockMessage(
        eligible
          ? ""
          : "Review unlocks after table booking completion/served food or approved room booking."
      );
    } catch (error) {
      setCanSubmitReview(false);
      setReviewLockMessage("Unable to verify booking completion now. Please try again.");
    }
  }

  useEffect(() => {
    async function fetchRestaurantDetails() {
      try {
        const restaurantResponse = await fetch(`http://localhost:5000/api/restaurants/${id}`);
        const restaurantData = await restaurantResponse.json();
        setRestaurant(restaurantData);

        const menuResponse = await fetch(`http://localhost:5000/api/menu/public/${restaurantData.ownerId}`);
        const menuData = await menuResponse.json();
        setMenuItems(Array.isArray(menuData) ? menuData : []);

        const reviewResponse = await fetch(`http://localhost:5000/api/reviews/${id}`);
        const reviewData = await reviewResponse.json();
        setReviews(Array.isArray(reviewData) ? reviewData : []);

        await checkReviewEligibility(restaurantData._id);
      } catch (error) {
      }
    }

    fetchRestaurantDetails();
  }, [id]);

  async function handleBookingSubmit(event) {
    event.preventDefault();
    const token = localStorage.getItem("token");

    if (!bookingForm.customerName || !bookingForm.guests || !bookingForm.date || !bookingForm.time) {
      return;
    }

    try {
      const bookingData = {
        restaurantId: restaurant._id,
        ownerId: restaurant.ownerId,
        customerName: bookingForm.customerName,
        guests: Number(bookingForm.guests),
        date: bookingForm.date,
        time: bookingForm.time,
        orderedItems: selectedItems,
        totalAmount: selectedItems.reduce((total, item) => total + item.price * item.quantity, 0)
      };

      const response = await fetch("http://localhost:5000/api/bookings/user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();
      if (!response.ok) {
        alert(`Booking failed: ${data.message || "Unknown error"}`);
        return;
      }

      alert("Table booked successfully");
      setBookingForm({
        customerName: "",
        guests: "",
        date: "",
        time: ""
      });
      setSelectedItems([]);
      await checkReviewEligibility(restaurant._id);
    } catch (error) {
      alert(`Booking error: ${error.message}`);
    }
  }

  async function handleRoomBookingSubmit(event) {
    event.preventDefault();
    const token = localStorage.getItem("token");

    const trimmedForm = {
      customerName: roomBookingForm.customerName?.trim(),
      customerEmail: roomBookingForm.customerEmail?.trim(),
      customerPhone: roomBookingForm.customerPhone?.trim(),
      roomType: roomBookingForm.roomType?.trim(),
      checkInDate: roomBookingForm.checkInDate?.trim(),
      checkOutDate: roomBookingForm.checkOutDate?.trim(),
      numberOfGuests: roomBookingForm.numberOfGuests?.trim()
    };

    if (
      !trimmedForm.customerName ||
      !trimmedForm.customerEmail ||
      !trimmedForm.customerPhone ||
      !trimmedForm.roomType ||
      !trimmedForm.checkInDate ||
      !trimmedForm.checkOutDate ||
      !trimmedForm.numberOfGuests
    ) {
      alert("Please fill all required room booking fields.");
      return;
    }

    try {
      const roomPrices = {
        single: 1000,
        double: 1500,
        suite: 2500,
        deluxe: 3500,
        presidential: 5000
      };

      const checkIn = new Date(trimmedForm.checkInDate);
      const checkOut = new Date(trimmedForm.checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      const totalAmount = roomPrices[trimmedForm.roomType] * nights;

      const response = await fetch("http://localhost:5000/api/room-bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          customerName: trimmedForm.customerName,
          customerEmail: trimmedForm.customerEmail,
          customerPhone: trimmedForm.customerPhone,
          restaurantId: restaurant._id,
          roomType: trimmedForm.roomType,
          checkInDate: trimmedForm.checkInDate,
          checkOutDate: trimmedForm.checkOutDate,
          numberofGuests: Number(trimmedForm.numberOfGuests),
          specialRequests: roomBookingForm.specialRequests?.trim() || "",
          totalAmount
        })
      });

      const data = await response.json();
      if (!response.ok) {
        alert(`Room booking failed: ${data.message || "Unknown error"}`);
        return;
      }

      alert("Room booking request submitted successfully.");
      setRoomBookingForm({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        roomType: "",
        checkInDate: "",
        checkOutDate: "",
        numberOfGuests: "",
        specialRequests: ""
      });
      await checkReviewEligibility(restaurant._id);
    } catch (error) {
      alert(`Room booking error: ${error.message}`);
    }
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!canSubmitReview) {
      alert("Complete booking requirements first to submit a review.");
      return;
    }

    if (!reviewForm.rating || !reviewForm.comment) return;

    try {
      const response = await fetch("http://localhost:5000/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          restaurantId: restaurant._id,
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment,
          userName: user?.name || "User"
        })
      });

      const newReview = await response.json();
      if (!response.ok) return;

      setReviews((prev) => [newReview, ...prev]);
      setReviewForm({ rating: "", comment: "" });
    } catch (error) {
    }
  }

  if (!restaurant) {
    return (
      <>
        <Navbar />
        <div className="restaurant-details-loading">Loading restaurant details...</div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="restaurant-details-page">
        <div className="restaurant-details-shell">
          <div className="app-navbar">
            <div className="navbar-tabs">
              <button
                className={`navbar-tab ${activeTab === "menu" ? "active" : ""}`}
                onClick={() => setActiveTab("menu")}
              >
                Menu
              </button>
              <button
                className={`navbar-tab ${activeTab === "booking" ? "active" : ""}`}
                onClick={() => setActiveTab("booking")}
              >
                Table Booking
              </button>
              <button
                className={`navbar-tab ${activeTab === "room-booking" ? "active" : ""}`}
                onClick={() => setActiveTab("room-booking")}
              >
                Room Booking
              </button>
            </div>
          </div>

          <div className="search-section">
            <div className="search-container">
              <span className="search-icon">Search</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search menu items..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
              />
            </div>
          </div>

          <div className={`content-section ${activeTab === "menu" ? "active" : ""}`}>
            <div className="section-header">
              <h2 className="section-title">Menu</h2>
              <p className="section-subtitle">Browse our dishes</p>
              {cartMessage && <div className="cart-success-message">{cartMessage}</div>}
            </div>

            {filteredMenuItems.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-text">No menu items available</div>
              </div>
            ) : (
              <div className="menu-grid">
                {filteredMenuItems.map((item) => (
                  <div key={item._id} className="menu-card">
                    <img
                      src={
                        item.imageUrl
                          ? item.imageUrl.startsWith("/")
                            ? item.imageUrl
                            : `/${item.imageUrl}`
                          : "https://picsum.photos/seed/food/300/200.jpg"
                      }
                      alt={item.name}
                      className="menu-card-image"
                      onError={(e) => {
                        e.target.src = "https://picsum.photos/seed/food/300/200.jpg";
                      }}
                    />
                    <div className="menu-card-content">
                      <h3 className="menu-card-title">{item.name}</h3>
                      <p className="menu-card-category">{item.category}</p>
                      <p className="menu-card-description">{item.description}</p>
                      <div className="menu-card-footer">
                        <span className="menu-card-price">Rs. {item.price}</span>
                        <button onClick={() => handleAddToPreOrder(item)} className="add-to-cart-btn">
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`content-section ${activeTab === "booking" ? "active" : ""}`}>
            <div className="section-header">
              <h2 className="section-title">Table Booking</h2>
              <p className="section-subtitle">Reserve a table and add pre-order items</p>
            </div>

            <div className="booking-menu-section">
              <h3 className="booking-menu-title">Pre-order Menu Items</h3>
              <p className="booking-menu-subtitle">Choose items before confirming your table booking</p>

              <div className="booking-menu-grid">
                {filteredMenuItems.map((item) => {
                  const selected = selectedItems.find((value) => value.menuItemId === item._id);
                  return (
                    <div key={item._id} className="booking-menu-card">
                      <img
                        src={
                          item.imageUrl
                            ? item.imageUrl.startsWith("/")
                              ? item.imageUrl
                              : `/${item.imageUrl}`
                            : "https://picsum.photos/seed/food/300/200.jpg"
                        }
                        alt={item.name}
                        className="booking-menu-card-image"
                        onError={(e) => {
                          e.target.src = "https://picsum.photos/seed/food/300/200.jpg";
                        }}
                      />
                      <div className="booking-menu-card-content">
                        <h4 className="booking-menu-card-title">{item.name}</h4>
                        <p className="booking-menu-card-category">{item.category}</p>
                        <p className="booking-menu-card-description">{item.description}</p>
                        <div className="booking-menu-card-footer">
                          <span className="booking-menu-card-price">Rs. {item.price}</span>
                          {selected ? (
                            <div className="quantity-controls">
                              <button
                                type="button"
                                className="quantity-btn"
                                onClick={() => handleRemoveFromPreOrder(item._id)}
                              >
                                -
                              </button>
                              <span>{selected.quantity}</span>
                              <button
                                type="button"
                                className="quantity-btn"
                                onClick={() =>
                                  handleAddToPreOrder({ _id: item._id, name: item.name, price: item.price })
                                }
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddToPreOrder(item)}
                              className="add-to-cart-btn"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedItems.length > 0 && (
              <div className="booking-cart-summary">
                <h3 className="booking-cart-title">Your Pre-order Cart</h3>
                <div className="booking-cart-items">
                  {selectedItems.map((item) => (
                    <div key={item.menuItemId} className="booking-cart-item">
                      <span className="booking-cart-item-name">{item.name}</span>
                      <span className="booking-cart-item-quantity">x{item.quantity}</span>
                      <span className="booking-cart-item-price">Rs. {item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="booking-cart-total">
                  <span>
                    Pre-order Total: Rs.{" "}
                    {selectedItems.reduce((total, item) => total + item.price * item.quantity, 0)}
                  </span>
                </div>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="booking-form">
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  type="text"
                  name="customerName"
                  className="form-input"
                  value={bookingForm.customerName}
                  onChange={handleBookingInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Guests</label>
                <input
                  type="number"
                  name="guests"
                  className="form-input"
                  value={bookingForm.guests}
                  onChange={handleBookingInputChange}
                  min="1"
                  max="20"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  name="date"
                  className="form-input"
                  value={bookingForm.date}
                  onChange={handleBookingInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Time</label>
                <input
                  type="time"
                  name="time"
                  className="form-input"
                  value={bookingForm.time}
                  onChange={handleBookingInputChange}
                  required
                />
              </div>

              <button type="submit" className="book-table-btn">
                Book Table with Pre-order
              </button>
            </form>
          </div>

          <div className={`content-section ${activeTab === "room-booking" ? "active" : ""}`}>
            <div className="section-header">
              <h2 className="section-title">Room Booking</h2>
              <p className="section-subtitle">Book your stay and then add your review</p>
            </div>

            <form onSubmit={handleRoomBookingSubmit} className="booking-form">
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  type="text"
                  name="customerName"
                  className="form-input"
                  value={roomBookingForm.customerName}
                  onChange={handleRoomBookingInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="customerEmail"
                  className="form-input"
                  value={roomBookingForm.customerEmail}
                  onChange={handleRoomBookingInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  type="tel"
                  name="customerPhone"
                  className="form-input"
                  value={roomBookingForm.customerPhone}
                  onChange={handleRoomBookingInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Room Type</label>
                <select
                  name="roomType"
                  className="form-input"
                  value={roomBookingForm.roomType}
                  onChange={handleRoomBookingInputChange}
                  required
                >
                  <option value="">Select room type</option>
                  <option value="single">Single Room - Rs.1000/night</option>
                  <option value="double">Double Room - Rs.1500/night</option>
                  <option value="suite">Suite - Rs.2500/night</option>
                  <option value="deluxe">Deluxe - Rs.3500/night</option>
                  <option value="presidential">Presidential - Rs.5000/night</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Check-in Date</label>
                <input
                  type="date"
                  name="checkInDate"
                  className="form-input"
                  value={roomBookingForm.checkInDate}
                  onChange={handleRoomBookingInputChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Check-out Date</label>
                <input
                  type="date"
                  name="checkOutDate"
                  className="form-input"
                  value={roomBookingForm.checkOutDate}
                  onChange={handleRoomBookingInputChange}
                  min={roomBookingForm.checkInDate || new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Number of Guests</label>
                <input
                  type="number"
                  name="numberOfGuests"
                  className="form-input"
                  value={roomBookingForm.numberOfGuests}
                  onChange={handleRoomBookingInputChange}
                  min="1"
                  max="10"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Special Requests (Optional)</label>
                <textarea
                  name="specialRequests"
                  className="form-input"
                  rows="3"
                  value={roomBookingForm.specialRequests}
                  onChange={handleRoomBookingInputChange}
                />
              </div>

              <button type="submit" className="book-table-btn book-room-btn">
                Book Room
              </button>
            </form>

            <div className="review-form-container">
              <h3>Write a Review</h3>
              {!canSubmitReview && <p className="review-lock-message">{reviewLockMessage}</p>}
              <form onSubmit={handleReviewSubmit}>
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <select
                    name="rating"
                    className="form-input"
                    value={reviewForm.rating}
                    onChange={handleReviewInputChange}
                    disabled={!canSubmitReview}
                    required
                  >
                    <option value="">Select a rating</option>
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Your Review</label>
                  <textarea
                    name="comment"
                    className="form-input"
                    rows="4"
                    value={reviewForm.comment}
                    onChange={handleReviewInputChange}
                    disabled={!canSubmitReview}
                    required
                  />
                </div>

                <button type="submit" className="book-table-btn" disabled={!canSubmitReview}>
                  Submit Review
                </button>
              </form>
            </div>

            <div className="existing-reviews">
              <h3>Customer Reviews</h3>
              {reviews.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-text">No reviews yet</div>
                </div>
              ) : (
                <div className="reviews-list">
                  {reviews.map((review) => (
                    <div key={review._id} className="review-card">
                      <div className="review-header">
                        <div className="review-author">
                          <strong>{review.userName || "Anonymous"}</strong>
                          <div className="review-rating">{"*".repeat(review.rating)}</div>
                        </div>
                        <div className="review-date">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="review-comment">{review.comment}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default RestaurantDetails;
