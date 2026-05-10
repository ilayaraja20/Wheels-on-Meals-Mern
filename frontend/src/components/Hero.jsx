import './Hero.css';
import { Link } from 'react-router-dom';

function Hero () {
    return (
        <section className='hero'>
            <div className='hero-overlay'>
                <div className='hero-content'>
                    <p className='hero-eyebrow'>Premium dining discovery</p>
                    <h1>
                        Discover standout restaurants, curated menus, and effortless reservations.
                    </h1>
                    <p>
                        Wheels on Meals helps diners and restaurant partners connect through polished discovery,
                        quick booking, and memorable food experiences across the city.
                    </p>
                    <div className='hero-buttons'>
                        <Link className='btn-primary' to='/register'>
                            Get Started
                        </Link>
                        <Link className='btn-secondary' to='/login'>
                            Login
                        </Link>
                    </div>
                </div>

                <div className='hero-panel'>
                    <div className='hero-badge'>Trusted by food lovers</div>
                    <div className='hero-stat-grid'>
                        <div className='hero-stat-card'>
                            <strong>120+</strong>
                            <span>Partner restaurants</span>
                        </div>
                        <div className='hero-stat-card'>
                            <strong>4.9/5</strong>
                            <span>Average dining rating</span>
                        </div>
                        <div className='hero-stat-card'>
                            <strong>Instant</strong>
                            <span>Reservation requests</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
export default Hero;
