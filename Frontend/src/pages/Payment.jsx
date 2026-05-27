import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { apiFetch, pollPaymentStatus } from '../api';
import './payment.css';

const Payment = () => {
  const { orderSlug: orderReference } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [order, setOrder] = useState(location.state?.order || null);
  const [method, setMethod] = useState('STRIPE');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(order?.shippingAddress?.id || '');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderReference) {
        setError('Missing order reference');
        return;
      }

      try {
        const data = await apiFetch(`/orders/${orderReference}`);
        setOrder(data);
        setSelectedAddressId(data.shippingAddress?.id || '');
      } catch (err) {
        setError(err.message || 'Unable to load order');
      }
    };

    if (!order) {
      loadOrder();
    }
  }, [order, orderReference]);

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        setIsLoadingAddresses(true);
        const savedAddresses = await apiFetch('/users/addresses');
        setAddresses(savedAddresses || []);
        setSelectedAddressId((current) => current || savedAddresses?.[0]?.id || '');
      } catch (err) {
        setError(err.message || 'Unable to load addresses');
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    loadAddresses();
  }, []);

  const startPayment = async () => {
    if (!selectedAddressId) {
      setError('Select a delivery address before payment');
      return;
    }

    try {
      setIsProcessing(true);
      setError('');
      setMessage('Saving delivery address...');

      const updatedOrder = await apiFetch(`/orders/${orderReference}/address`, {
        method: 'PUT',
        body: JSON.stringify({ addressId: Number(selectedAddressId) }),
      });
      setOrder(updatedOrder);
      setMessage('Initiating payment...');

      const payment = await apiFetch('/payments', {
        method: 'POST',
        body: JSON.stringify({
          orderReference,
          method,
        }),
      });

      setPaymentStatus(payment.status);
      setMessage(`Payment status: ${payment.status}`);

      const finalPayment = await pollPaymentStatus(orderReference, {
        timeoutSeconds: 30,
        intervalMillis: 1000,
        onStatus: (status) => {
          setPaymentStatus(status);
          setMessage(`Payment status: ${status}`);
        },
      });

      setPaymentStatus(finalPayment.status);
      if (finalPayment.status === 'COMPLETED') {
        setMessage(`Order ${orderReference} placed successfully.`);
        return;
      }

      throw new Error(`Payment ${finalPayment.status.toLowerCase()}`);
    } catch (err) {
      setError(err.message || 'Payment failed');
      setMessage('');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="payment-page">
      <section className="payment-header">
        <h2>Payment</h2>
        <p>{orderReference}</p>
      </section>

      <section className="payment-panel">
        {order && (
          <div className="payment-summary">
            <h3>Order Summary</h3>
            <p>Status: {order.status}</p>
            <p>Total: Rs {Number(order.totalAmount || 0).toFixed(2)}</p>
            <p>Items: {order.items?.length || 0}</p>
            {isLoadingAddresses ? (
              <p className="payment-loading"><span className="payment-loader" />Loading addresses...</p>
            ) : addresses.length > 0 ? (
              <div className="payment-address">
                <label htmlFor="payment-address">Delivery Address</label>
                <select
                  id="payment-address"
                  value={selectedAddressId}
                  onChange={(event) => setSelectedAddressId(event.target.value)}
                  disabled={isProcessing || paymentStatus === 'COMPLETED'}
                >
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.type}: {address.line1}, {address.city}, {address.state}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="payment-address-missing">
                <strong>Delivery address required</strong>
                <p>Select an address before continuing to payment.</p>
                <button type="button" className="payment-secondary" onClick={() => navigate('/userUpdatedetails')}>
                  Add Address
                </button>
              </div>
            )}
          </div>
        )}

        <div className="payment-methods">
          <h3>Payment Method</h3>
          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="STRIPE"
              checked={method === 'STRIPE'}
              onChange={(event) => setMethod(event.target.value)}
              disabled={isProcessing || paymentStatus === 'COMPLETED'}
            />
            Stripe
          </label>
          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="RAZORPAY"
              checked={method === 'RAZORPAY'}
              onChange={(event) => setMethod(event.target.value)}
              disabled={isProcessing || paymentStatus === 'COMPLETED'}
            />
            Razorpay
          </label>
        </div>

        {message && <p className="payment-message">{message}</p>}
        {error && <p className="payment-error">{error}</p>}

        <div className="payment-actions">
          {paymentStatus === 'COMPLETED' ? (
            <>
              <Link className="payment-button" to="/userInventory">View Orders</Link>
              <button className="payment-secondary" onClick={() => navigate('/')}>Continue Shopping</button>
            </>
          ) : (
            <button className="payment-button" onClick={startPayment} disabled={isProcessing || isLoadingAddresses || !orderReference || !selectedAddressId}>
              {isProcessing ? 'Processing...' : 'Pay Now'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

export default Payment;
