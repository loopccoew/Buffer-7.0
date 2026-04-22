import { Link, useNavigate } from 'react-router-dom';
import { Plane, Utensils, Smartphone, ShoppingBag } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  const handleSearch = (query, category) => {
    navigate(`/search?q=${encodeURIComponent(query)}&category=${category}`);
  };

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1 className="hero-title">Compare Anything. Save Everywhere.</h1>
        <p className="hero-subtitle">Flights, food, electronics, and more—find the best true price instantly.</p>
        
        <div className="search-wrapper">
          <SearchBar onSearch={handleSearch} placeholder="Compare anything — flights, food, products..." />
        </div>

        <div className="category-tiles">
          <Link to="/travel" className="category-tile glass-card">
            <Plane size={32} className="tile-icon" />
            <h3>Travel</h3>
            <p>Flights & Hotels</p>
          </Link>
          <Link to="/food" className="category-tile glass-card">
            <Utensils size={32} className="tile-icon" />
            <h3>Food</h3>
            <p>Delivery & Dining</p>
          </Link>
          <div onClick={() => navigate('/search?category=electronics')} className="category-tile glass-card">
            <Smartphone size={32} className="tile-icon" />
            <h3>Electronics</h3>
            <p>Phones & Laptops</p>
          </div>
          <div onClick={() => navigate('/search?category=accessories')} className="category-tile glass-card">
            <ShoppingBag size={32} className="tile-icon" />
            <h3>Shopping</h3>
            <p>Fashion & Accessories</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
