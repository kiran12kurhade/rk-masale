// [kiran] ProductCard Component with weight pill price-switch logic
import React, { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface WeightOption {
  label: string;
  price: number;
}

interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  image: string;
  basePrice: number;
  weightOptions: WeightOption[];
  inStock: boolean;
}

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  
  // Set the first weight variant as the default selected option
  const defaultWeight = product.weightOptions.length > 0 ? product.weightOptions[0].label : '250g';
  const [selectedWeight, setSelectedWeight] = useState(defaultWeight);

  // Compute the price dynamically based on weight selected
  const activeOption = product.weightOptions.find(opt => opt.label === selectedWeight);
  const displayPrice = activeOption ? activeOption.price : product.basePrice;

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product, selectedWeight, 1);
  };

  return (
    <div className="glass-card" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      position: 'relative',
      borderRadius: 'var(--radius-md)'
    }}>
      {/* Category Tag */}
      <span style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(4px)',
        padding: '4px 10px',
        borderRadius: '50px',
        fontSize: '11px',
        fontWeight: 700,
        color: 'var(--primary)',
        boxShadow: 'var(--shadow-sm)',
        zIndex: 5
      }}>
        {product.category}
      </span>

      {/* Stock status badge */}
      <span style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        zIndex: 5
      }}>
        {product.inStock ? (
          <span className="badge badge-success">Available</span>
        ) : (
          <span className="badge badge-danger">Sold Out</span>
        )}
      </span>

      {/* Image container */}
      <div style={{
        width: '100%',
        height: '220px',
        backgroundColor: 'var(--gray-light)',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <img
          src={product.image}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'var(--transition)'
          }}
          className="product-image"
        />
      </div>

      {/* Content */}
      <div style={{
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        gap: '12px'
      }}>
        {/* Title */}
        <h4 style={{
          fontSize: '16px',
          fontWeight: 700,
          lineHeight: '1.4',
          minHeight: '44px',
          color: 'var(--dark)'
        }}>
          {product.name}
        </h4>

        {/* Description */}
        <p style={{
          fontSize: '13px',
          color: 'var(--gray)',
          lineHeight: '1.5',
          height: '60px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical'
        }}>
          {product.description || 'शुद्ध आणि अस्सल चवीचा कोल्हापुरी मसाला.'}
        </p>

        {/* Weight options selector */}
        <div style={{ marginTop: 'auto' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--gray)', marginBottom: '6px', textTransform: 'uppercase' }}>
            वजन निवडा (Select weight):
          </p>
          <div style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap'
          }}>
            {product.weightOptions.map((opt) => {
              const isSelected = selectedWeight === opt.label;
              return (
                <button
                  key={opt.label}
                  disabled={!product.inStock}
                  onClick={() => setSelectedWeight(opt.label)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '50px',
                    fontSize: '12px',
                    fontWeight: 700,
                    border: isSelected ? '1.5px solid var(--primary)' : '1.5px solid var(--gray-light)',
                    backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                    color: isSelected ? 'var(--primary)' : 'var(--dark-soft)',
                    cursor: product.inStock ? 'pointer' : 'not-allowed',
                    opacity: product.inStock ? 1 : 0.6,
                    transition: 'var(--transition)'
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price & Buy Button */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '8px',
          paddingTop: '12px',
          borderTop: '1px solid var(--gray-light)'
        }}>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--gray)', display: 'block' }}>किंमत (Price)</span>
            <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>
              ₹{displayPrice}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className="btn btn-primary"
            style={{
              padding: '10px 14px',
              borderRadius: '50px',
              opacity: product.inStock ? 1 : 0.5,
              cursor: product.inStock ? 'pointer' : 'not-allowed'
            }}
          >
            <ShoppingCart size={18} />
            <span style={{ fontSize: '13px', fontWeight: 700 }}>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
