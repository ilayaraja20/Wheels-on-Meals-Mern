import './Services.css';

function Services () {
    const services = [
        {
            title: "Curated Menus",
            image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80",
            description: "Browse signature dishes, chef specials, and seasonal menus from top-rated dining spots."
        },
        {
            title: "Easy Table Booking",
            image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1000&q=80",
            description: "Reserve tables in minutes with a smoother booking flow built for busy diners and families."
        },
        {
            title: "Private Dining",
            image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80",
            description: "Plan celebrations, team dinners, and intimate events with premium private room options."
        }
    ];

    return (
        <section className='services'>
            <div className='services-shell'>
                <div className='services-header'>
                    <p className='section-tag'>What we offer</p>
                    <h2>
                        Everything you need for a premium dining journey.
                    </h2>
                    <p>
                        From first discovery to final reservation, our platform is designed to make restaurant experiences feel effortless.
                    </p>
                </div>

                <div className='services-container'>
                    {services.map((service) => (
                        <article className='service-card' key={service.title}>
                            <div className='service-image-wrap'>
                                <img src={service.image} alt={service.title}/>
                            </div>
                            <div className='service-copy'>
                                <h3>{service.title}</h3>
                                <p>{service.description}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
export default Services;
