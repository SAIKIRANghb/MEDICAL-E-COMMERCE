import React, { useContext, useEffect, useRef, useState } from 'react';
import './cart.css';
import { Toast } from 'primereact/toast';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { CartContextCreate } from '../CartContext';

const Cart = () => {
  const toast = useRef(null);
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [totalAmount, setTotalAmount] = useState(0);
  const [error, setError] = useState('');
  const [checkoutStatus, setCheckoutStatus] = useState('');
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { setCartFromData, clearCartCount } = useContext(CartContextCreate);

  const loadCart = async () => {
    try {
      const data = await apiFetch('/cart');
      setCartItems(data.items || []);
      setTotalAmount(Number(data.totalAmount || 0));
      setCartFromData(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load cart');
    }
  };

  useEffect(() => {
    loadCart();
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

  const checkout = async () => {
    if (!selectedAddressId) {
      setError('Please add and select a delivery address before checkout');
      return;
    }

    try {
      setIsCheckingOut(true);
      setError('');
      setCheckoutStatus('Creating order...');
      const order = await apiFetch('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({ addressId: Number(selectedAddressId) }),
      });
      setCartItems([]);
      setTotalAmount(0);
      clearCartCount();
      setCheckoutStatus('Redirecting to payment...');
      toast.current?.show({
        severity: 'info',
        summary: 'Order Created',
        detail: 'Continue to payment',
        life: 1500,
      });
      navigate(`/payment/${order.orderReference}`, { state: { order } });
    } catch (err) {
      setError(err.message || 'Checkout failed');
      setCheckoutStatus('');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const updateQuantity = async (item, quantity) => {
    try {
      const data = await apiFetch(`/cart/items/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          productId: item.productId,
          quantity,
        }),
      });
      setCartItems(data.items || []);
      setTotalAmount(Number(data.totalAmount || 0));
      setCartFromData(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to update cart item');
    }
  };

  const removeItem = async (itemId) => {
    try {
      await apiFetch(`/cart/items/${itemId}`, { method: 'DELETE' });
      await loadCart();
    } catch (err) {
      setError(err.message || 'Unable to remove cart item');
    }
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="cart-page">
        <section className="cart-header">
          <h2>Your Cart</h2>
          <p>{cartItems.length === 0 ? 'Your cart is empty.' : `${cartItems.length} item${cartItems.length === 1 ? '' : 's'} ready for checkout.`}</p>
          {checkoutStatus && <p className="cart-status">{checkoutStatus}</p>}
          {error && <p className="error">{error}</p>}
        </section>

        {cartItems.length === 0 ? (
          <section className="empty-cart">
            <div className="empty-cart-icon">+</div>
            <h3>Your cart is waiting</h3>
            <p>Add medicines, wellness essentials, or care products and review everything here before checkout.</p>
            <div className="empty-cart-actions">
              <button className="checkout-btn" onClick={() => navigate('/')}>Browse Medicines</button>
              <button className="secondary-cart-btn" onClick={() => navigate('/')}>Continue Shopping</button>
            </div>
            <div className="empty-cart-notes">
              <span>Secure checkout</span>
              <span>Quick refills</span>
              <span>Order tracking</span>
            </div>
          </section>
        ) : (
          <section className="cart-layout">
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <article key={item.id} className="cart-item-card">
                  <div className="cart-item-image">
                    <img src="/product-photo-37909522022105225.webp" alt={item.productName} />
                  </div>
                  <div className="cart-item-info">
                    <h3>{item.productName}</h3>
                    <div className="cart-item-prices">
                      <span>Unit: Rs {Number(item.unitPrice).toFixed(2)}</span>
                      <strong>Line total: Rs {Number(item.totalPrice).toFixed(2)}</strong>
                    </div>
                    <div className="quantity-controls">
                      <button onClick={() => updateQuantity(item, item.quantity - 1)} disabled={item.quantity <= 1}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item, item.quantity + 1)}>+</button>
                      <button className="remove-btn" onClick={() => removeItem(item.id)}>Remove</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="cart-summary">
              <span>Order Total</span>
              <strong>Rs {totalAmount.toFixed(2)}</strong>
              <label className="address-select-label" htmlFor="checkout-address">Delivery Address</label>
              {isLoadingAddresses ? (
                <p className="cart-loading"><span className="cart-loader" />Loading addresses...</p>
              ) : addresses.length === 0 ? (
                <button className="secondary-cart-btn" onClick={() => navigate('/userUpdatedetails')}>
                  Add Address
                </button>
              ) : (
                <select
                  id="checkout-address"
                  className="address-select"
                  value={selectedAddressId}
                  onChange={(event) => setSelectedAddressId(event.target.value)}
                >
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.type}: {address.line1}, {address.city}, {address.state}
                    </option>
                  ))}
                </select>
              )}
              <button className="checkout-btn" onClick={checkout} disabled={isCheckingOut || isLoadingAddresses || !selectedAddressId}>
                {isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}
              </button>
            </aside>
          </section>
        )}
      </div>
    </>
  );
};

export default Cart;
