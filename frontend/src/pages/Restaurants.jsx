import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Restaurants.css";

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    async function fetchRestaurants() {
      try {
        const response = await fetch("http://localhost:5000/api/restaurants?status=approved");
        const data = await response.json();
        setRestaurants(data);
      } catch (error) {
        console.log("Error fetching restaurants:", error);
      }
    }

    fetchRestaurants();
  }, []);

  return (
    <>
      <Navbar />

      <section className="restaurants-page">
        <div className="restaurants-page__header">
          <p className="restaurants-page__tag">Wheels on Meals</p>
          <h1>Restaurants</h1>
          <p className="restaurants-page__subtitle">
            Explore available restaurants, cuisine types, timings, and locations.
          </p>
        </div>

        <div className="restaurants-page__grid">
          {restaurants.length === 0 ? (
            <p className="restaurants-page__empty">No restaurants available right now.</p>
          ) : (
            restaurants.map((restaurant) => (
              <article className="restaurants-page__card" key={restaurant._id}>
        <div className="restaurants-page__card-image">
        <img
       src={restaurant.imageUrl || "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80"}
       alt={restaurant.restaurantName}
      />
      </div>



                <div className="restaurants-page__card-content">
                  <h2>{restaurant.restaurantName}</h2>
                  <p className="restaurants-page__cuisine">{restaurant.cuisine}</p>
                  <p className="restaurants-page__location">{restaurant.location}</p>
                  <p className="restaurants-page__timing">
                    {restaurant.openingTime} - {restaurant.closingTime}
                  </p>
                  <p className="restaurants-page__description">
                    {restaurant.description}
                  </p>

             <Link
              to={`/restaurants/${restaurant._id}`}
              className="restaurants-page__button"
             >
             View Details
            </Link>

                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Restaurants;
