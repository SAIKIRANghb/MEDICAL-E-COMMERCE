import React, { useEffect, useState } from "react";
import "./userYourInventory.css";
import Sidebar from "../Components/UserSidebar";
import { apiFetch } from "../api";
import { Link } from "react-router-dom";

const formatStatus = (status) => (status || '').replaceAll('_', ' ');
const canRefreshPayment = (status) => ['PENDING', 'FAILED', 'CANCELLED'].includes(status);

export default function UserYourinventory() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('');
  const [error, setError] = useState('');
  const [pageInfo, setPageInfo] = useState({
    page: 0,
    size: 8,
    totalElements: 0,
    totalPages: 0,
  });

  const loadPaymentStatus = async (orderReference) => {
    try {
      const payment = await apiFetch(`/payments/${orderReference}`);
      setPaymentStatus(payment.status);
    } catch {
      setPaymentStatus('');
    }
  };

  const loadOrders = async (nextPage = pageInfo.page) => {
      try {
        const data = await apiFetch(`/orders?page=${nextPage}&size=${pageInfo.size}`);
        setOrders(data?.content || []);
        setPageInfo({
          page: data?.page || 0,
          size: data?.size || pageInfo.size,
          totalElements: data?.totalElements || 0,
          totalPages: data?.totalPages || 0,
        });
        const firstOrder = data?.content?.[0] || null;
        setSelectedOrder(firstOrder);
        setPaymentStatus('');
        if (firstOrder?.orderReference) {
          await loadPaymentStatus(firstOrder.orderReference);
        }
      } catch (err) {
        setError(err.message || 'Unable to load orders');
      }
    };
  useEffect(() => {
    loadOrders();
  }, []);

  const viewOrder = async (orderReference) => {
    try {
      const order = await apiFetch(`/orders/${orderReference}`);
      setSelectedOrder(order);
      setError('');
      await loadPaymentStatus(orderReference);
    } catch (err) {
      setError(err.message || 'Unable to load order');
    }
  };

  const pollPayment = async (orderReference) => {
    try {
      setError('');
      const payment = await apiFetch(`/payments/${orderReference}/poll?timeoutSeconds=5&intervalMillis=1000`);
      setPaymentStatus(payment.status);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to poll payment');
    }
  };

  return (
    <div className="user-orders-page">
      <Sidebar />
      <main className="user-orders-container">
        <header className="orders-header">
          <h2>Past Orders</h2>
          <p>Review purchases, payment status, and item details without digging through order IDs.</p>
        </header>
        {error && <p className="orders-error">{error}</p>}

        {orders.length === 0 ? (
          <section className="orders-empty">
            <p>You do not have any orders yet.</p>
          </section>
        ) : (
          <section className="orders-layout">
            <div className="orders-list">
              {orders.map((order) => (
                <button
                  type="button"
                  key={order.orderReference}
                  className={`order-card ${selectedOrder?.orderReference === order.orderReference ? 'active' : ''}`}
                  onClick={() => viewOrder(order.orderReference)}
                >
                  <span className="order-reference">{order.orderReference}</span>
                  <strong>Rs {Number(order.totalAmount || 0).toFixed(2)}</strong>
                  <span>{order.items?.length || 0} item{(order.items?.length || 0) === 1 ? '' : 's'}</span>
                  <span className={`order-status status-${(order.status || '').toLowerCase()}`}>
                    {formatStatus(order.status)}
                  </span>
                </button>
              ))}
              {orders.length > 0 && (
                <div className="orders-pagination">
                  <button disabled={pageInfo.page === 0} onClick={() => loadOrders(pageInfo.page - 1)}>
                    Prev
                  </button>
                  <span>
                    Page {pageInfo.totalPages === 0 ? 0 : pageInfo.page + 1} of {pageInfo.totalPages}
                    {pageInfo.totalElements > 0 && ` (${pageInfo.totalElements} orders)`}
                  </span>
                  <button disabled={pageInfo.page + 1 >= pageInfo.totalPages} onClick={() => loadOrders(pageInfo.page + 1)}>
                    Next
                  </button>
                </div>
              )}
            </div>

            {selectedOrder && (
              <article className="order-details">
                <div className="order-details-header">
                  <div>
                    <span className="order-reference">{selectedOrder.orderReference}</span>
                    <h3>Order Details</h3>
                  </div>
                  <span className={`order-status status-${(selectedOrder.status || '').toLowerCase()}`}>
                    {formatStatus(selectedOrder.status)}
                  </span>
                </div>
                <div className="order-summary-row">
                  <span>Total</span>
                  <strong>Rs {Number(selectedOrder.totalAmount || 0).toFixed(2)}</strong>
                </div>
                <div className="order-summary-row">
                  <span>Payment</span>
                  <strong>{paymentStatus || 'No payment yet'}</strong>
                </div>
                {selectedOrder.shippingAddress && (
                  <div className="order-address-box">
                    <span>Delivery Address</span>
                    <strong>{selectedOrder.shippingAddress.type}</strong>
                    <p>
                      {selectedOrder.shippingAddress.line1}
                      {selectedOrder.shippingAddress.line2 ? `, ${selectedOrder.shippingAddress.line2}` : ''}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}, {selectedOrder.shippingAddress.zip}, {selectedOrder.shippingAddress.country}
                    </p>
                  </div>
                )}
                <div className="payment-actions-row">
                  {!paymentStatus && selectedOrder.status === 'PENDING' && (
                    <Link className="pay-order-link" to={`/payment/${selectedOrder.orderReference}`} state={{ order: selectedOrder }}>
                      Pay Order
                    </Link>
                  )}
                  {canRefreshPayment(paymentStatus) && (
                    <button className="poll-payment-btn" onClick={() => pollPayment(selectedOrder.orderReference)}>
                      Refresh Payment
                    </button>
                  )}
                </div>

                <div className="order-items">
                  {selectedOrder.items?.map((item, index) => (
                    <div className="order-item" key={`${selectedOrder.orderReference}-${item.productName}-${index}`}>
                      <div>
                        <strong>{item.productName || 'Medicine'}</strong>
                        <span>Quantity {item.quantity}</span>
                      </div>
                      <span>Rs {Number(item.unitPrice || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </article>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
