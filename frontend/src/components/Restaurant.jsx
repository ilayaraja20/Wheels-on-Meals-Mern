import './Restaurant.css';
import { FaStar } from "react-icons/fa";
import { FaMapMarkerAlt } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useEffect, useState } from 'react';

function Restaurant () {
    const restaurants = [
        {
            name: "Spice Garden",
            city: "Chennai",
            image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80",
            description: "Modern South Indian dining with standout tasting menus and warm evening ambience.",
            rating: "5.0"
        },
        {
            name: "Food Paradise",
            city: "Bangalore",
            image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80",
            description: "A vibrant destination for comfort food, family dinners, and highly rated chef specials.",
            rating: "4.9"
        },
        {
            name: "Tasty Bites",
            city: "Coimbatore",
            image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80",
            description: "A stylish casual dining favorite known for fast service and memorable signature plates.",
            rating: "4.8"
        }
    ];

    return (
        <section className='restaurants'>
            <div className='restaurants-shell'>
                <div className='restaurants-header'>
                    <div>
                        <p className='section-tag'>Featured places</p>
                        <h2>
                            Popular restaurants diners keep coming back to.
                        </h2>
                    </div>
                    <Link className='restaurants-link' to='/Restaurants'>
                        Explore all restaurants
                    </Link>
                </div>

                <div className='restaurant-container'>
                    {restaurants.map((restaurant) => (
                        <article className='restaurant-card' key={restaurant.name}>
                            <div className='restaurant-image-wrap'>
                                <img src={restaurant.image} alt={restaurant.name}/>
                            </div>
                            <div className='restaurant-copy'>
                                <div className='restaurant-title-row'>
                                    <h3>{restaurant.name}</h3>
                                    <span className='restaurant-rating-value'>{restaurant.rating}</span>
                                </div>
                                <div className='rating'>
                                    <FaStar color='gold' />
                                    <FaStar color='gold' />
                                    <FaStar color='gold' />
                                    <FaStar color='gold' />
                                    <FaStar color='gold' />
                                </div>
                                <p className='restaurant-location'>
                                    <FaMapMarkerAlt />{restaurant.city}
                                </p>
                                <p className='restaurant-description'>{restaurant.description}</p>
                                <Link className='menu-link' to='/Login'>
                                 View Menu 
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
export default Restaurant;
