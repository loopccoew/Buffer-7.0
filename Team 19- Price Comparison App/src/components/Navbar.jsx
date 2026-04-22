import { Link } from 'react-router-dom';
import { Search, User, Compass } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar glass-panel">
      <Link to="/" className="navbar-logo">
        <Compass className="logo-icon" />
        <span>CompareAll</span>
      </Link>
      
      <div className="navbar-links">
        <Link to="/travel" className="nav-link">Travel</Link>
        <Link to="/food" className="nav-link">Food</Link>
        <Link to="/dashboard" className="nav-link">
          <User size={18} />
          <span>Dashboard</span>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
