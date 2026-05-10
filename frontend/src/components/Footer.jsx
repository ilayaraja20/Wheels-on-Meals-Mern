import "./Footer.css";
import { FaInstagram, FaFacebook, FaTwitter } from "react-icons/fa";

function Footer() {

  return (

    <footer className="footer">

      <h2>Wheel On Meals</h2>

      <div className="footer-links">
        <a href="#">About</a>
        <a href="#">Contact</a>
        <a href="#">Services</a>
      </div>

      <div className="social-icons">
        <FaInstagram />
        <FaFacebook />
        <FaTwitter />
      </div>

      <p>© 2026 Wheel On Meals</p>

    </footer>

  );
}

export default Footer;