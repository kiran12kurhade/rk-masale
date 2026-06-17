// [kiran] Navigation Header with categories filter, search, and Cart Trigger
import React from 'react';
import { ShoppingBag, Search, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface HeaderProps {
  onCartClick: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onAdminClick: () => void;
}

const Header: React.FC<HeaderProps> = ({
  onCartClick,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onAdminClick,
}) => {
  const { cartCount } = useCart();
  const categories = ['All', 'Masala', 'Mirchi Powder', 'Papad'];

  return (
    <header className="glass-panel" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '12px 0',
      transition: 'var(--transition)'
    }}>
      <div className="container" style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}>
        {/* Top Row: Brand & Actions */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px'
        }}>
          {/* Logo / Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => onCategoryChange('All')}>
            <span style={{ fontSize: '28px' }}>🌶️</span>
            <div>
              <h1 style={{ fontSize: '20px', letterSpacing: '0.5px', color: 'var(--primary)', textShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                RK मसाले
              </h1>
              <p style={{ fontSize: '10px', fontWeight: 600, color: 'var(--gray)', textTransform: 'uppercase', marginTop: '-2px' }}>
                अस्सल कोल्हापुरी चव
              </p>
            </div>
          </div>

          {/* Search bar (Desktop) */}
          <div className="search-container" style={{
            position: 'relative',
            flex: '0 1 400px',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Search size={18} style={{
              position: 'absolute',
              left: '12px',
              color: 'var(--gray)'
            }} />
            <input
              type="text"
              placeholder="मसाले शोधा (Search spices...)"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="form-input"
              style={{
                paddingLeft: '38px',
                borderRadius: '50px',
                backgroundColor: 'rgba(0,0,0,0.02)',
                border: '1.5px solid var(--gray-light)'
              }}
            />
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Admin Panel Button */}
            <button
              onClick={onAdminClick}
              className="btn btn-secondary"
              title="Admin Dashboard"
              style={{
                padding: '8px 12px',
                borderRadius: '50px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <ShieldCheck size={18} />
              <span className="hide-mobile">Admin</span>
            </button>

            {/* Shopping Cart Trigger */}
            <button
              onClick={onCartClick}
              className="btn btn-primary"
              style={{
                position: 'relative',
                padding: '10px 18px',
                borderRadius: '50px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ShoppingBag size={18} />
              <span className="hide-mobile">Cart</span>
              {cartCount > 0 && (
                <span className="cart-badge" style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  backgroundColor: 'var(--secondary)',
                  color: 'var(--dark)',
                  fontSize: '11px',
                  fontWeight: 800,
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  animation: 'pulse 1s infinite'
                }}>
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Row: Navigation / Category Pills */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '4px',
          whiteSpace: 'nowrap',
          scrollbarWidth: 'none' // Hide scrollbar Firefox
        }} className="category-scroll">
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => onCategoryChange(category)}
                style={{
                  padding: '6px 16px',
                  borderRadius: '50px',
                  fontSize: '13px',
                  fontWeight: 600,
                  border: isSelected ? '1.5px solid var(--primary)' : '1.5px solid var(--gray-light)',
                  backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                  color: isSelected ? 'var(--primary)' : 'var(--dark-soft)',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                {category === 'All' ? 'सर्व मसाले (All)' : category}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

export default Header;
