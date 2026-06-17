// [kiran] AdminOrders view to list client purchases and update fulfillment status
import React, { useState, useEffect } from 'react';
import { Truck, CheckCircle, Clock, Calendar, Phone, MapPin } from 'lucide-react';

interface OrderItem {
  name: string;
  weight: string;
  qty: number;
  price: number;
}

interface Order {
  _id: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  fulfillmentStatus: 'Placed' | 'Shipped' | 'Delivered';
  createdAt: string;
}

interface AdminOrdersProps {
  token: string;
}

const AdminOrders: React.FC<AdminOrdersProps> = ({ token }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch orders');
      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fulfillmentStatus: newStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update status');
      
      // Update local state directly
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order._id === orderId ? { ...order, fulfillmentStatus: data.fulfillmentStatus } : order
        )
      );
    } catch (err: any) {
      alert(err.message || 'Error updating order status');
    }
  };

  const getFulfillmentIcon = (status: string) => {
    switch (status) {
      case 'Placed': return <Clock size={16} style={{ color: 'hsl(38, 92%, 50%)' }} />;
      case 'Shipped': return <Truck size={16} style={{ color: 'hsl(210, 85%, 50%)' }} />;
      case 'Delivered': return <CheckCircle size={16} style={{ color: 'var(--success)' }} />;
      default: return null;
    }
  };

  const getFulfillmentColor = (status: string) => {
    switch (status) {
      case 'Placed': return 'rgba(245, 124, 0, 0.1)';
      case 'Shipped': return 'rgba(33, 150, 243, 0.1)';
      case 'Delivered': return 'rgba(76, 175, 80, 0.1)';
      default: return 'transparent';
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading orders dashboard...</div>;
  if (error) return <div style={{ color: 'var(--error)', padding: '20px', textAlign: 'center' }}>{error}</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '20px', fontWeight: 800 }}>ग्राहक ऑर्डर्स (Orders Log)</h3>
        <button onClick={fetchOrders} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>
          Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--gray)' }} className="glass-panel">
          No orders received yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orders.map((order) => (
            <div key={order._id} className="glass-panel" style={{
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              border: '1px solid var(--gray-light)'
            }}>
              
              {/* Order Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                borderBottom: '1px solid var(--gray-light)',
                paddingBottom: '12px',
                marginBottom: '16px'
              }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 800 }}>{order.customerName}</h4>
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '6px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--gray)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={14} />
                      {new Date(order.createdAt).toLocaleString('en-IN')}
                    </span>
                    <span style={{ fontSize: '13px', color: 'var(--gray)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={14} />
                      {order.phone}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Payment Status Badge */}
                  <span className={`badge ${order.paymentStatus === 'paid' ? 'badge-success' : 'badge-danger'}`}>
                    {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                  </span>

                  {/* Fulfillment Dropdown */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '50px',
                    backgroundColor: getFulfillmentColor(order.fulfillmentStatus)
                  }}>
                    {getFulfillmentIcon(order.fulfillmentStatus)}
                    <select
                      value={order.fulfillmentStatus}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      style={{
                        border: 'none',
                        backgroundColor: 'transparent',
                        fontWeight: 700,
                        fontSize: '13px',
                        color: 'var(--dark-soft)',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Placed">Placed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Order Info Body */}
              <div style={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '20px'
              }} className="order-grid">
                
                {/* Shipping Details */}
                <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ fontSize: '13px', display: 'flex', gap: '6px' }}>
                    <MapPin size={16} style={{ color: 'var(--gray)', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>Address:</strong> {order.address} <br/>
                      <strong>Pincode:</strong> {order.pincode}
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--gray)' }}>
                    <strong>Gateway Order ID:</strong> {order.razorpayOrderId} <br/>
                    <strong>Transaction Payment ID:</strong> {order.razorpayPaymentId || 'N/A'}
                  </div>
                </div>

                {/* Items Tally */}
                <div style={{
                  flex: '1 1 300px',
                  backgroundColor: 'var(--light)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--gray-light)',
                  alignSelf: 'flex-start'
                }}>
                  <p style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--gray)', marginBottom: '8px' }}>
                    खरेदी यादी (Items Tally)
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                        <span>
                          <strong>{item.name}</strong> ({item.weight}) x {item.qty}
                        </span>
                        <span style={{ fontWeight: 600 }}>₹{item.price * item.qty}</span>
                      </div>
                    ))}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 800,
                      borderTop: '1px solid var(--gray-light)',
                      paddingTop: '6px',
                      marginTop: '6px',
                      fontSize: '14px'
                    }}>
                      <span>Total Amount:</span>
                      <span style={{ color: 'var(--primary)' }}>₹{order.subtotal}</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
