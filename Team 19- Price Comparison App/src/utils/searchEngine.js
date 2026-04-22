// Dummy data imports - assuming they are imported or fetched.
import productsData from '../data/products.json';
import flightsData from '../data/flights.json';
import foodData from '../data/food.json';
import hotelsData from '../data/hotels.json';

// Smart Score calculation based on weights (0-100)
export const calculateSmartScore = (price, rating, speed, maxPrice, maxSpeed, weights) => {
  // Normalize price: lower is better. normalizedPrice = 1 - (price/maxPrice)
  const normPrice = maxPrice ? Math.max(0, 1 - (price / maxPrice)) : 1;
  // Normalize rating: out of 5.
  const normRating = Math.max(0, rating / 5);
  // Normalize speed: lower is better (days or mins)
  const normSpeed = maxSpeed ? Math.max(0, 1 - (speed / maxSpeed)) : 1;

  const totalWeight = weights.price + weights.rating + weights.speed;
  if (totalWeight === 0) return 0; // Avoid NaN

  const score = (
    (normPrice * weights.price) +
    (normRating * weights.rating) +
    (normSpeed * weights.speed)
  ) / totalWeight;

  return Math.round(score * 100);
};

export const searchProducts = (query) => {
  const q = query.toLowerCase();
  return productsData.filter(p => 
    p.product_name.toLowerCase().includes(q) || 
    p.brand.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  );
};

export const searchFlights = (query) => {
  const q = query.toLowerCase();
  return flightsData.filter(r => 
    r.from_city.toLowerCase().includes(q) || 
    r.to_city.toLowerCase().includes(q) ||
    q.includes(r.to_city.toLowerCase()) // simplistic
  );
};

export const searchFood = (query) => {
  const q = query.toLowerCase();
  return foodData.filter(f => 
    f.dish_name.toLowerCase().includes(q) || 
    f.restaurant_name.toLowerCase().includes(q)
  );
};

export const searchHotels = (query) => {
    const q = query.toLowerCase();
    return hotelsData.filter(h => 
      h.city.toLowerCase().includes(q) || 
      h.hotel_name.toLowerCase().includes(q)
    );
};
