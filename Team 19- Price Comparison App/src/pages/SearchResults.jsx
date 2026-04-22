import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterSidebar from '../components/FilterSidebar';
import ProductCard from '../components/ProductCard';
import DSAPanel from '../components/DSAPanel';
import ProductModal from '../components/ProductModal';
import { searchProducts, calculateSmartScore } from '../utils/searchEngine';
import { useAppContext } from '../context/AppContext';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';

  const [weights, setWeights] = useState({ price: 50, rating: 30, speed: 20 });
  const [filters, setFilters] = useState({ maxPrice: 100000, minRating: 0, maxDays: 30 });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalListings, setModalListings] = useState([]);
  
  const { addPriceAlert, saveComparison } = useAppContext();

  // Perform search and filtering (with simulated DSA timing)
  const startTime = performance.now();
  const rawResults = useMemo(() => searchProducts(query), [query]);
  
  // Apply Filters
  const filteredResults = useMemo(() => {
    return rawResults.filter(product => {
      // Find if any listing meets filter criteria
      const validListings = product.listings.filter(l => {
        const finalPrice = l.listed_price + l.delivery_fee - l.bank_offer_amount - l.coupon_discount_amount;
        return finalPrice <= filters.maxPrice && l.seller_rating >= filters.minRating && l.delivery_days <= filters.maxDays;
      });
      return validListings.length > 0;
    });
  }, [rawResults, filters]);

  const timeTaken = Math.round(performance.now() - startTime);

  const handleViewDetails = (product, scoredListings) => {
    setSelectedProduct(product);
    setModalListings(scoredListings.sort((a, b) => b.score - a.score));
  };

  const handleSetAlert = (product) => {
    addPriceAlert({
      id: Date.now().toString(),
      product_name: product.product_name,
      target_price: product.listings[0].listed_price * 0.9, // 10% lower
      current_price: product.listings[0].listed_price
    });
    alert("Price drop alert set for " + product.product_name);
  };

  const handleSaveComparison = () => {
    saveComparison({
      id: Date.now().toString(),
      query,
      category,
      date: new Date().toISOString()
    });
    alert("Comparison saved to dashboard!");
  };

  return (
    <div className="search-results-page" style={{ display: 'flex', gap: '2rem', padding: '1rem' }}>
      <FilterSidebar 
        weights={weights} setWeights={setWeights}
        filters={filters} setFilters={setFilters}
      />

      <div className="main-content" style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2>Results for "{query}"</h2>
            <p style={{ color: 'var(--text-muted)' }}>Found {filteredResults.length} matching items</p>
          </div>
          <button className="btn-outline" style={{ padding: '0.5rem 1rem' }} onClick={handleSaveComparison}>
            Save Comparison
          </button>
        </div>

        {filteredResults.length > 0 ? (
          <div className="results-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
            {filteredResults.map(product => (
              <ProductCard 
                key={product.product_id} 
                product={product} 
                onViewDetails={handleViewDetails}
                onSetAlert={handleSetAlert}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
            <h3>No results found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try adjusting your filters or search query.</p>
          </div>
        )}

        <DSAPanel resultsCount={filteredResults.length} timeTaken={timeTaken} />
      </div>

      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          listings={modalListings} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}
    </div>
  );
};

export default SearchResults;
