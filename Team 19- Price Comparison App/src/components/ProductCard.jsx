import { useState } from 'react';
import { calculateSmartScore } from '../utils/searchEngine';
import './ProductCard.css';

const ProductCard = ({ product, onViewDetails, onSetAlert }) => {
  // Find the best listing based on SmartScore (default weights: price: 50, rating: 30, speed: 20)
  const weights = { price: 50, rating: 30, speed: 20 };
  
  // Find maxes for normalization
  const maxPrice = Math.max(...product.listings.map(l => l.listed_price));
  const maxSpeed = Math.max(...product.listings.map(l => l.delivery_days));

  const listingsWithScore = product.listings.map(l => {
    // Calculate true final price
    const finalPrice = l.listed_price + l.delivery_fee - l.bank_offer_amount - l.coupon_discount_amount;
    const score = calculateSmartScore(finalPrice, l.seller_rating, l.delivery_days, maxPrice, maxSpeed, weights);
    return { ...l, finalPrice, score };
  });

  const bestListing = listingsWithScore.sort((a, b) => b.score - a.score)[0];

  return (
    <div className="product-card glass-card">
      <div className="product-image">
        <img src={product.image_url} alt={product.product_name} />
        <div className="score-badge">
          <span>{bestListing.score}</span>
        </div>
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.product_name}</h3>
        <p className="product-brand">{product.brand}</p>
        
        <div className="best-listing">
          <div className="platform-name">{bestListing.platform}</div>
          <div className="price-row">
            {bestListing.finalPrice < bestListing.listed_price && (
              <span className="listed-price">₹{bestListing.listed_price}</span>
            )}
            <span className="final-price">₹{bestListing.finalPrice}</span>
          </div>
          <div className="delivery-info">
            Delivers in {bestListing.delivery_days} days • {bestListing.seller_rating} ★
          </div>
        </div>

        <div className="card-actions">
          <button className="btn-outline" onClick={() => onViewDetails(product, listingsWithScore)}>View Details</button>
          <button className="btn-icon" onClick={() => onSetAlert(product)}>🔔</button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
