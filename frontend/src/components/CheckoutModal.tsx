// [kiran] Checkout Modal Form collecting customer info and initiating Razorpay SDK payments
import React, { useState } from 'react';
import { X, CreditCard, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (order: any) => void;
}

// Function to load the Razorpay SDK script dynamically in the browser
const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, onPaymentSuccess }) => {
  const { cart, subtotal, clearCart } = useCart();
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    address: '',
    pincode: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear validation error when user types
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'नाव आवश्यक आहे (Name is required)';
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = 'फोन नंबर आवश्यक आहे (Phone is required)';
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = 'कृपया वैध १०-अंकी फोन नंबर प्रविष्ट करा (Enter valid 10-digit mobile)';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'पत्ता आवश्यक आहे (Address is required)';
    }

    const pincodeRegex = /^\d{6}$/;
    if (!formData.pincode.trim()) {
      newErrors.pincode = 'पिनकोड आवश्यक आहे (Pincode is required)';
    } else if (!pincodeRegex.test(formData.pincode)) {
      newErrors.pincode = 'कृपया वैध ६-अंकी पिनकोड प्रविष्ट करा (Enter valid 6-digit Pincode)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsProcessing(true);

    try {
      // 1. Load the Razorpay SDK
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        alert('Razorpay payment gateway failed to load. Please check your network connection.');
        setIsProcessing(false);
        return;
      }

      // 2. Contact Backend to create Razorpay Order
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const orderResponse = await fetch(`${apiUrl}/api/payments/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart }),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.message || 'Failed to create order on the server');
      }

      // 3. Configure Razorpay checkout options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_T2nu4kq2BAWkY9', // Key ID
        amount: orderData.amount, // Amount in paise
        currency: orderData.currency,
        name: '⭐ RK Masale ⭐',
        description: 'खरेदी देयक (Spice Order Checkout)',
        order_id: orderData.orderId, // Order ID generated in backend
        handler: async (response: any) => {
          // Inside payment handler: Trigger verification on backend
          try {
            setIsProcessing(true);
            const verifyResponse = await fetch(`${apiUrl}/api/payments/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                customerDetails: formData,
                items: cart,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (verifyData.success) {
              clearCart();
              onPaymentSuccess(verifyData.order);
              onClose();
            } else {
              alert(verifyData.message || 'Payment signature verification failed.');
            }
          } catch (verifyError) {
            console.error('Signature verification connection error:', verifyError);
            alert('Unable to verify payment signature. Please contact support.');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: formData.customerName,
          contact: formData.phone,
        },
        notes: {
          address: formData.address,
        },
        theme: {
          color: '#d32f2f', // Premium spice red color
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.on('payment.failed', function (resp: any) {
        alert(`Payment transaction failed: ${resp.error.description}`);
      });

      razorpayInstance.open();
    } catch (error: any) {
      console.error('Checkout processing error:', error);
      alert(error.message || 'Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      backdropFilter: 'blur(5px)',
      zIndex: 160,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }} onClick={onClose}>
      
      {/* Modal Container */}
      <div style={{
        width: '100%',
        maxWidth: '500px',
        backgroundColor: 'var(--white)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-lg)',
        padding: '24px',
        position: 'relative',
        animation: 'scaleIn 0.3s ease-out'
      }} onClick={(e) => e.stopPropagation()}>
        
        {/* Close Button */}
        <button onClick={onClose} style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--gray)'
        }}>
          <X size={20} />
        </button>

        <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CreditCard style={{ color: 'var(--primary)' }} />
          डिलिव्हरी पत्ता (Delivery Details)
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--gray)', marginBottom: '20px' }}>
          ऑर्डर पूर्ण करण्यासाठी कृपया तुमचा अचूक पत्ता प्रविष्ट करा.
        </p>

        <form onSubmit={handlePaymentSubmit}>
          {/* Customer Name */}
          <div className="form-group">
            <label className="form-label">नाव (Full Name)</label>
            <input
              type="text"
              name="customerName"
              placeholder="e.g. किरण कुऱ्हाडे"
              value={formData.customerName}
              onChange={handleInputChange}
              className="form-input"
              disabled={isProcessing}
            />
            {errors.customerName && <p style={{ fontSize: '12px', color: 'var(--error)', marginTop: '4px' }}>{errors.customerName}</p>}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label className="form-label">फोन नंबर (Phone Number)</label>
            <input
              type="tel"
              name="phone"
              placeholder="e.g. 9763354823"
              value={formData.phone}
              onChange={handleInputChange}
              className="form-input"
              disabled={isProcessing}
            />
            {errors.phone && <p style={{ fontSize: '12px', color: 'var(--error)', marginTop: '4px' }}>{errors.phone}</p>}
          </div>

          {/* Address */}
          <div className="form-group">
            <label className="form-label">डिलिव्हरी पत्ता (Full Address)</label>
            <textarea
              name="address"
              placeholder="e.g. घर नंबर, गल्लीचे नाव, गाव/शहर, कोल्हापूर"
              value={formData.address}
              onChange={handleInputChange}
              className="form-input"
              style={{ minHeight: '80px', resize: 'vertical' }}
              disabled={isProcessing}
            />
            {errors.address && <p style={{ fontSize: '12px', color: 'var(--error)', marginTop: '4px' }}>{errors.address}</p>}
          </div>

          {/* Pincode */}
          <div className="form-group">
            <label className="form-label">पिनकोड (Pincode)</label>
            <input
              type="text"
              name="pincode"
              placeholder="e.g. 416101"
              value={formData.pincode}
              onChange={handleInputChange}
              className="form-input"
              disabled={isProcessing}
            />
            {errors.pincode && <p style={{ fontSize: '12px', color: 'var(--error)', marginTop: '4px' }}>{errors.pincode}</p>}
          </div>

          {/* Totals Summary */}
          <div style={{
            margin: '20px 0',
            padding: '16px',
            backgroundColor: 'var(--light)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--gray-light)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
              <span style={{ color: 'var(--gray)', fontWeight: 500 }}>Total Items:</span>
              <span style={{ fontWeight: 700 }}>{cart.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800 }}>
              <span style={{ color: 'var(--dark)' }}>एकूण बिल (Amount to Pay):</span>
              <span style={{ color: 'var(--primary)' }}>₹{subtotal}</span>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isProcessing}
            style={{
              width: '100%',
              padding: '14px 0',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>प्रक्रिया सुरू आहे (Processing...)</span>
              </>
            ) : (
              <span>पैसे भरा (Pay Now with Razorpay)</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CheckoutModal;
