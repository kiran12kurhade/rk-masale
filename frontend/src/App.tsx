// [kiran] Main App router and controller coordinating storefront and admin views
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AdminLogin from './components/AdminLogin';
import AdminProducts from './components/AdminProducts';
import AdminOrders from './components/AdminOrders';
import { ShieldCheck, LogOut, CheckCircle2, MessageSquare, ArrowLeft } from 'lucide-react';

const App: React.FC = () => {
  // Navigation Routing State
  const [view, setView] = useState<'storefront' | 'admin'>('storefront');
  const [adminTab, setAdminTab] = useState<'products' | 'orders'>('products');
  
  // Auth Token State
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('rk_admin_token'));

  // Catalog State
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Category Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Overlay Drawers / Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Checkout Success State
  const [successOrder, setSuccessOrder] = useState<any | null>(null);

  // Fetch catalog from backend API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const categoryQuery = selectedCategory !== 'All' ? `category=${selectedCategory}` : '';
      const searchQueryParam = searchQuery ? `search=${searchQuery}` : '';
      
      const queryParams = [categoryQuery, searchQueryParam].filter(Boolean).join('&');
      const response = await fetch(`${apiUrl}/api/products?${queryParams}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve products');
      }
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Re-fetch products when filters change or view resets
    if (view === 'storefront') {
      fetchProducts();
    }
  }, [selectedCategory, searchQuery, view]);

  // Auth Operations
  const handleLoginSuccess = (newToken: string) => {
    localStorage.setItem('rk_admin_token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('rk_admin_token');
    setToken(null);
    setView('storefront');
  };

  // Construct URL-encoded WhatsApp message deep link
  const getWhatsAppLink = (order: any) => {
    const businessPhone = '919763354823'; // Formatted with country code +91
    
    const itemsText = order.items.map((item: any) => 
      `- ${item.name} (${item.weight}) x ${item.qty} Qty (₹${item.price * item.qty})`
    ).join('\n');

    const message = `*⭐ नवीन ऑर्डर - RK मसाले ⭐*

*ग्राहक:* ${order.customerName}
*फोन:* ${order.phone}
*डिलिव्हरी पत्ता:* ${order.address}
*पिनकोड:* ${order.pincode}

*खरेदी यादी (Items List):*
${itemsText}

*एकूण बिल (Grand Total):* ₹${order.subtotal}
*Razorpay Order ID:* ${order.razorpayOrderId}

*एकदा वापरा… कायम RK च मागा!*`;

    return `https://wa.me/${businessPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* 1. CUSTOMER STOREFRONT VIEW */}
      {view === 'storefront' && (
        <>
          <Header
            onCartClick={() => setIsCartOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onAdminClick={() => setView('admin')}
          />

          <main className="container" style={{ flexGrow: 1, paddingBottom: '60px' }}>
            {/* If Order Success, Display Animated Receipt Screen */}
            {successOrder ? (
              <div style={{
                maxWidth: '600px',
                margin: '50px auto',
                padding: '30px',
                textAlign: 'center',
                borderRadius: 'var(--radius-md)',
                animation: 'scaleIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
              }} className="glass-panel">
                <CheckCircle2 size={64} style={{ color: 'var(--success)', marginBottom: '16px' }} />
                <h2 style={{ color: 'var(--dark)', fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
                  ऑर्डर यशस्वी झाली!
                </h2>
                <h4 style={{ color: 'var(--success)', fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
                  Order Placed Successfully!
                </h4>
                
                <div style={{
                  backgroundColor: 'var(--light)',
                  padding: '20px',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'left',
                  border: '1px solid var(--gray-light)',
                  marginBottom: '24px'
                }}>
                  <p style={{ margin: '4px 0', fontSize: '14px' }}><strong>Customer Name:</strong> {successOrder.customerName}</p>
                  <p style={{ margin: '4px 0', fontSize: '14px' }}><strong>Fulfillment Status:</strong> {successOrder.fulfillmentStatus}</p>
                  <p style={{ margin: '4px 0', fontSize: '14px' }}><strong>Subtotal:</strong> ₹{successOrder.subtotal}</p>
                  <p style={{ margin: '4px 0', fontSize: '14px' }}><strong>Razorpay Order ID:</strong> {successOrder.razorpayOrderId}</p>
                  <p style={{ margin: '4px 0', fontSize: '12px', color: 'var(--gray)', marginTop: '10px' }}>
                    * An invoice invoice receipt has been dispatched to business email.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {/* WhatsApp button */}
                  <a
                    href={getWhatsAppLink(successOrder)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{
                      backgroundColor: '#25D366',
                      borderColor: '#25D366',
                      color: 'white',
                      boxShadow: '0 4px 14px rgba(37, 211, 102, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '14px 0',
                      fontSize: '15px'
                    }}
                  >
                    <MessageSquare size={20} />
                    <span>WhatsApp वर ऑर्डर पाठवा (Send to WhatsApp)</span>
                  </a>

                  <button
                    onClick={() => setSuccessOrder(null)}
                    className="btn btn-secondary"
                    style={{ padding: '12px 0' }}
                  >
                    खरेदी सुरू ठेवा (Continue Shopping)
                  </button>
                </div>
              </div>
            ) : (
              // Else Display Hero Banner & Products Grid
              <>
                <Hero />

                <h3 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '20px', color: 'var(--dark)' }}>
                  {selectedCategory === 'All' ? 'आमचे खास मसाले (Our Spices Catalog)' : `${selectedCategory} catalog`}
                </h3>

                {loading ? (
                  <div style={{ padding: '80px', textAlign: 'center', color: 'var(--gray)' }}>
                    लोड होत आहे (Loading Spices...)
                  </div>
                ) : error ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--error)' }}>
                    {error}. Please verify connection to server.
                  </div>
                ) : products.length === 0 ? (
                  <div style={{ padding: '80px', textAlign: 'center', color: 'var(--gray)' }}>
                    मसाले सापडले नाहीत (No spices match your criteria)
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                    gap: '24px',
                    animation: 'fadeIn 0.5s ease-out'
                  }}>
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                )}
              </>
            )}
          </main>

          {/* Cart drawer panel */}
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            onCheckoutClick={() => setIsCheckoutOpen(true)}
          />

          {/* Checkout modal form */}
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            onPaymentSuccess={(order) => setSuccessOrder(order)}
          />
        </>
      )}

      {/* 2. SECURE ADMIN INTERFACE VIEW */}
      {view === 'admin' && (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          
          {/* Admin Header */}
          <header className="glass-panel" style={{ padding: '14px 0', borderBottom: '1px solid var(--gray-light)' }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={24} style={{ color: 'var(--primary)' }} />
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 800 }}>RK मसाले Admin</h2>
                  <p style={{ fontSize: '11px', color: 'var(--gray)', marginTop: '-2px' }}>Control Dashboard</p>
                </div>
              </div>

              {token && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setAdminTab('products')}
                    className="btn"
                    style={{
                      padding: '8px 16px',
                      fontSize: '13px',
                      backgroundColor: adminTab === 'products' ? 'var(--primary-light)' : 'transparent',
                      color: adminTab === 'products' ? 'var(--primary)' : 'var(--dark-soft)'
                    }}
                  >
                    Products CRUD
                  </button>
                  <button
                    onClick={() => setAdminTab('orders')}
                    className="btn"
                    style={{
                      padding: '8px 16px',
                      fontSize: '13px',
                      backgroundColor: adminTab === 'orders' ? 'var(--primary-light)' : 'transparent',
                      color: adminTab === 'orders' ? 'var(--primary)' : 'var(--dark-soft)'
                    }}
                  >
                    Orders Panel
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px' }}>
                {/* Back to shop */}
                <button
                  onClick={() => setView('storefront')}
                  className="btn btn-secondary"
                  style={{ padding: '8px 14px', fontSize: '13px', borderRadius: '50px' }}
                >
                  <ArrowLeft size={16} /> <span className="hide-mobile">Shop Storefront</span>
                </button>

                {token && (
                  <button
                    onClick={handleLogout}
                    className="btn btn-primary"
                    style={{ padding: '8px 14px', fontSize: '13px', borderRadius: '50px' }}
                  >
                    <LogOut size={16} /> <span className="hide-mobile">Logout</span>
                  </button>
                )}
              </div>

            </div>
          </header>

          {/* Admin Main Body */}
          <main className="container" style={{ flexGrow: 1, padding: '30px 20px 60px 20px' }}>
            {!token ? (
              <AdminLogin onLoginSuccess={handleLoginSuccess} />
            ) : adminTab === 'products' ? (
              <AdminProducts token={token} />
            ) : (
              <AdminOrders token={token} />
            )}
          </main>
        </div>
      )}

      {/* Shared Footer */}
      <footer style={{
        backgroundColor: 'var(--dark)',
        color: 'rgba(255,255,255,0.7)',
        padding: '30px 20px',
        textAlign: 'center',
        fontSize: '13px',
        borderTop: '4px solid var(--primary)',
        marginTop: 'auto'
      }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p style={{ fontWeight: 700, color: 'white', fontSize: '15px' }}>⭐ सुप्रसिद्ध RK मसाले ⭐</p>
          <p>📍 जयसिंगपूर, जि. कोल्हापूर | 📞 Contact: 9763354823 | 📧 Email: kiran12kurhade@gmail.com</p>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '8px' }}>
            &copy; {new Date().getFullYear()} RK Masale. All rights reserved. Handoff built for Jaysingpur spices.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default App;
