import { X, ExternalLink, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './ProductModal.css';

const ProductModal = ({ product, listings, onClose }) => {
  const { addRegretShield } = useAppContext();

  const handleMarkPurchased = () => {
    addRegretShield({
      id: Date.now().toString(),
      product_name: product.product_name,
      purchase_price: listings[0].finalPrice, // Assuming ordered by score, user probably bought best pick
      purchase_date: new Date().toISOString(),
      platform: listings[0].platform
    });
    alert("Added to Regret Shield tracker!");
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
        <button className="btn-close" onClick={onClose}><X size={24} /></button>
        
        <div className="modal-header">
          <img src={product.image_url} alt={product.product_name} className="modal-image" />
          <div className="modal-title">
            <h2>{product.product_name}</h2>
            <p className="modal-brand">{product.brand} | {product.category}</p>
          </div>
        </div>

        <div className="modal-body">
          <h3>Price Breakdown & Comparison</h3>
          <div className="listings-table-wrapper">
            <table className="listings-table">
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Listed Price</th>
                  <th>Delivery</th>
                  <th>Bank/Coupon</th>
                  <th>True Final Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l, i) => (
                  <tr key={i} className={i === 0 ? 'best-row' : ''}>
                    <td className="platform-col">{l.platform}</td>
                    <td>₹{l.listed_price}</td>
                    <td>+₹{l.delivery_fee} ({l.delivery_days}d)</td>
                    <td style={{ color: 'var(--success)' }}>
                      -₹{l.bank_offer_amount + l.coupon_discount_amount}
                      <br/>
                      <small>{l.coupon_code}</small>
                    </td>
                    <td className="final-price-col">₹{l.finalPrice}</td>
                    <td>
                      <button className="btn-visit" onClick={() => window.open('#', '_blank')}>
                        <ExternalLink size={16} /> Visit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="specifications">
            <h3>Key Specifications</h3>
            <div className="specs-grid">
              {Object.entries(product.specifications).map(([k, v]) => (
                <div key={k} className="spec-item">
                  <span className="spec-key">{k}</span>
                  <span className="spec-val">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-shield" onClick={handleMarkPurchased}>
            <ShieldCheck size={20} style={{ marginRight: '0.5rem' }} />
            Mark as Purchased (Enable Regret Shield)
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
