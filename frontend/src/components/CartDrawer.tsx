// [kiran] CartDrawer Sidebar view displaying current selections, totals, and link to Checkout
import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckoutClick: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, onCheckoutClick }) => {
  const { cart, updateQty, removeFromCart, subtotal, cartCount } = useCart();

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      backdropFilter: 'blur(4px)',
      zIndex: 150,
      display: 'flex',
      justifyContent: 'flex-end',
      transition: 'var(--transition)'
    }} onClick={onClose}>
      
      {/* Drawer content */}
      <div style={{
        width: '100%',
        maxWidth: '440px',
        height: '100%',
        backgroundColor: 'var(--white)',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideInRight 0.3s ease-out',
        position: 'relative'
      }} onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid var(--gray-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={20} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
              तुमची खरेदी पिशवी (Your Cart)
            </h3>
            <span style={{
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              fontSize: '12px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '50px'
            }}>{cartCount}</span>
          </div>
          <button onClick={onClose} style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--dark-soft)',
            padding: '4px'
          }}>
            <X size={24} />
          </button>
        </div>

        {/* Cart items list */}
        <div style={{
          flexGrow: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {cart.length === 0 ? (
            <div style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '12px',
              color: 'var(--gray)'
            }}>
              <span style={{ fontSize: '48px' }}>🛒</span>
              <p style={{ fontWeight: 600, fontSize: '15px' }}>पिशवी रिकामी आहे (Cart is empty)</p>
              <button className="btn btn-primary" onClick={onClose} style={{ padding: '8px 16px', fontSize: '13px' }}>
                खरेदी सुरू करा (Shop Spices)
              </button>
            </div>
          ) : (
            cart.map((item, index) => (
              <div key={`${item.productId}-${item.weight}-${index}`} style={{
                display: 'flex',
                gap: '12px',
                paddingBottom: '16px',
                borderBottom: '1px solid var(--gray-light)',
                alignItems: 'center'
              }}>
                {/* Image */}
                <div style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  backgroundColor: 'var(--gray-light)',
                  flexShrink: 0
                }}>
                  <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>

                {/* Details */}
                <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--dark)' }}>
                    {item.name}
                  </h5>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{
                      backgroundColor: 'var(--gray-light)',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      color: 'var(--dark-soft)'
                    }}>{item.weight}</span>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
                      ₹{item.price} each
                    </span>
                  </div>

                  {/* Quantity Controls */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '4px'
                  }}>
                    <button
                      onClick={() => updateQty(item.productId, item.weight, item.qty - 1)}
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '4px',
                        border: '1px solid var(--gray-light)',
                        backgroundColor: 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: '14px', fontWeight: 700, width: '20px', textAlign: 'center' }}>{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.productId, item.weight, item.qty + 1)}
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '4px',
                        border: '1px solid var(--gray-light)',
                        backgroundColor: 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                {/* Price & Delete */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                  <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--dark)' }}>
                    ₹{item.price * item.qty}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.productId, item.weight)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--gray)',
                      cursor: 'pointer',
                      padding: '4px'
                    }}
                  >
                    <Trash2 size={16} hover-color="var(--error)" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div style={{
            padding: '20px',
            borderTop: '1px solid var(--gray-light)',
            backgroundColor: 'var(--light)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', color: 'var(--gray)', fontWeight: 600 }}>एकूण किंमत (Subtotal):</span>
              <span style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary)' }}>₹{subtotal}</span>
            </div>
            
            <button
              onClick={() => {
                onClose();
                onCheckoutClick();
              }}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px 0',
                fontSize: '15px',
                borderRadius: 'var(--radius-sm)'
              }}
            >
              खरेदी करा (Proceed to Checkout)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
