import {Link, useLocation, useNavigate} from 'react-router-dom';
import './Navbar.css';
function Navbar () {
    const location = useLocation();
    const navigate = useNavigate();
    const isRestaurantDetailsPage = location.pathname.includes('/restaurant');
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/Login');
        alert("Logged Out Successfully");
    };

 return (
        <nav className="navbar">
            <div className="logo">
           Wheels on Meals
            </div>
            <ul className="nav-links">
                {isRestaurantDetailsPage ? (
                    <li>
                        <button onClick={handleLogout} className='logout-btn'>
                            Logout
                        </button>
                    </li>
                ) : (
                <>
                 <li>
                    <Link to ='/'>Home</Link>
                </li>
                <li>
                    <Link to ='/Restaurants'>Restaurant</Link>
                </li>
                <li>
                    <Link to ='/Login'>Login</Link>
                </li>
                <li>
                    <Link to ='/Register'>Register</Link>
                </li>
                </>
                )}
 
            </ul>
        </nav>
    );
}
export default Navbar;