import React, { useContext, useEffect, useRef, useState } from 'react';
import { SearchContextCreate } from '../SearchContext';
import { CartContextCreate } from '../CartContext';
import './searchedItems.css';
import NoProducts from './NoProducts';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiAssetUrl, apiFetch } from '../api';
import { Toast } from 'primereact/toast';

const formatStatus = (status) => {
    if (!status) {
        return 'Active';
    }
    return status.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

const SearchedItems = () => {
    const { searchItems, searchItem, searchLoading, searchError, searchPageInfo } = useContext(SearchContextCreate);
    const { refreshCartCount } = useContext(CartContextCreate);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const category = searchParams.get('category')?.trim() || '';
    const [error, setError] = useState('');
    const [reviewProduct, setReviewProduct] = useState(null);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState('');
    const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
    const [processingProductId, setProcessingProductId] = useState(null);
    const toast = useRef(null);

    const addToCart = async (productId) => {
        try {
            await apiFetch('/cart/items', {
                method: 'POST',
                body: JSON.stringify({
                    productId,
                    quantity: 1,
                }),
            });
            await refreshCartCount();
            setError('');
            toast.current?.show({
                severity: 'success',
                summary: 'Added to cart',
                detail: 'Medicine added successfully.',
                life: 1800,
            });
        } catch (err) {
            setError(err.message || 'Unable to add item to cart');
            toast.current?.show({
                severity: 'error',
                summary: 'Cart update failed',
                detail: err.message || 'Unable to add item to cart',
                life: 2500,
            });
        }
    };

    const buy = async (productId) => {
        if (!selectedAddressId) {
            setError('Please add and select a delivery address before buying');
            toast.current?.show({
                severity: 'error',
                summary: 'Address required',
                detail: 'Add a delivery address from your dashboard first.',
                life: 2500,
            });
            return;
        }

        try {
            setProcessingProductId(productId);
            const order = await apiFetch('/orders', {
                method: 'POST',
                body: JSON.stringify({
                    addressId: Number(selectedAddressId),
                    items: [{ productId, quantity: 1 }],
                }),
            });
            setError('');
            navigate(`/payment/${order.orderReference}`, { state: { order } });
        } catch (err) {
            setError(err.message || 'Unable to buy product');
            toast.current?.show({
                severity: 'error',
                summary: 'Unable to buy product',
                detail: err.message || 'Please try again.',
                life: 2500,
            });
        } finally {
            setProcessingProductId(null);
        }
    };

    const openReviewPopup = (product) => {
        setReviewProduct(product);
        setReviewForm({ rating: 5, comment: '' });
        setReviewModalOpen(true);
    };

    const closeReviewPopup = () => {
        setReviewModalOpen(false);
        setReviewProduct(null);
        setReviewForm({ rating: 5, comment: '' });
    };

    const submitReview = async () => {
        if (!reviewProduct) {
            return;
        }

        try {
            await apiFetch('/reviews', {
                method: 'POST',
                body: JSON.stringify({
                    productId: reviewProduct.id,
                    rating: Number(reviewForm.rating),
                    comment: reviewForm.comment,
                }),
            });
            setReviewForm({ rating: 5, comment: '' });
            closeReviewPopup();
            setError('');
            toast.current?.show({
                severity: 'success',
                summary: 'Review submitted',
                detail: 'Thanks for sharing your feedback.',
                life: 1800,
            });
        } catch (err) {
            setError(err.message || 'Unable to submit review');
            toast.current?.show({
                severity: 'error',
                summary: 'Review failed',
                detail: err.message || 'Unable to submit review',
                life: 2500,
            });
        }
    };

    useEffect(() => {
        const loadAddresses = async () => {
            try {
                setIsLoadingAddresses(true);
                const savedAddresses = await apiFetch('/users/addresses');
                setAddresses(savedAddresses || []);
                setSelectedAddressId((current) => current || savedAddresses?.[0]?.id || '');
            } catch {
                setAddresses([]);
            } finally {
                setIsLoadingAddresses(false);
            }
        };

        loadAddresses();
    }, []);

    const items = searchItems || [];
    const visibleError = error || searchError;
    const goToPage = (nextPage) => {
        const params = new URLSearchParams(searchParams);
        params.set('page', String(nextPage));
        navigate(`/?${params.toString()}`);
    };

    return (
        <>
            <Toast ref={toast} />
            <div className="search-summary">
                <h2>{category ? category : 'Search Results'}</h2>
                {category ? <p>Showing medicines in this category</p> : searchItem && <p>Showing medicines matching "{searchItem}"</p>}
                {items.length > 0 && (
                    <div className="search-address-row">
                        <label htmlFor="search-address">Delivery Address</label>
                        {isLoadingAddresses ? (
                            <span className="search-address-loading"><span className="search-loader" />Loading addresses...</span>
                        ) : addresses.length === 0 ? (
                            <button type="button" onClick={() => navigate('/userUpdatedetails')}>Add Address</button>
                        ) : (
                            <select
                                id="search-address"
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
                    </div>
                )}
            </div>
            {visibleError && <p className="error">{visibleError}</p>}
            {searchLoading ? (
                <p className="search-loading">Searching...</p>
            ) : items.length === 0 ? (
                <NoProducts />
            ) : (
                <div className="medicines-list">
                    {items.map((medicine) => (
                        <div key={medicine.id} className="medicine-card">
                            <div className="medicine-image">
                                <img
                                    src={apiAssetUrl(medicine.imageUrls?.[0]) || "/product-photo-37909522022105225.webp"}
                                    alt={medicine.name}
                                />
                            </div>
                            <div className="medicine-info">
                                <h2 className="medicine-name">{medicine.name}</h2>
                                <p className="medicine-seller">{medicine.category || 'General'} | SKU: {medicine.sku}</p>
                                <p className="medicine-description">{medicine.description}</p>
                                <div className="medicine-meta">
                                    <p className="medicine-price">Rs {Number(medicine.price).toFixed(2)}</p>
                                    <span className={`status-pill status-${(medicine.status || 'ACTIVE').toLowerCase().replaceAll('_', '-')}`}>
                                        {formatStatus(medicine.status)}
                                    </span>
                                </div>
                                <div className="medicine-actions">
                                <button
                                    className="buy-btn"
                                    style={{ fontWeight: '800' }}
                                    onClick={() => buy(medicine.id)}
                                    disabled={isLoadingAddresses || processingProductId === medicine.id || medicine.status !== 'ACTIVE'}
                                >
                                    {medicine.status !== 'ACTIVE' ? 'Unavailable' : processingProductId === medicine.id ? 'Processing...' : 'Buy Now'}
                                </button>
                                    <button
                                        className="cart-btn"
                                        style={{ fontWeight: '800' }}
                                        onClick={() => addToCart(medicine.id)}
                                        disabled={medicine.status !== 'ACTIVE'}
                                    >
                                        Add to Cart
                                    </button>
                                    <button
                                        className="cart-btn review-card-btn"
                                        style={{ fontWeight: '800' }}
                                        onClick={() => openReviewPopup(medicine)}
                                    >
                                        Review
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {items.length > 0 && (
                <div className="search-pagination">
                    <button disabled={searchPageInfo.page === 0} onClick={() => goToPage(searchPageInfo.page - 1)}>
                        Prev
                    </button>
                    <span>
                        Page {searchPageInfo.totalPages === 0 ? 0 : searchPageInfo.page + 1} of {searchPageInfo.totalPages}
                        {searchPageInfo.totalElements > 0 && ` (${searchPageInfo.totalElements} results)`}
                    </span>
                    <button disabled={searchPageInfo.page + 1 >= searchPageInfo.totalPages} onClick={() => goToPage(searchPageInfo.page + 1)}>
                        Next
                    </button>
                </div>
            )}
            {reviewModalOpen && reviewProduct && (
                <div className="review-modal-backdrop" role="presentation" onClick={closeReviewPopup}>
                    <div
                        className="review-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="review-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="review-modal-header">
                            <div>
                                <span className="review-modal-eyebrow">Product review</span>
                                <h2 id="review-modal-title">{reviewProduct.name}</h2>
                            </div>
                            <button
                                type="button"
                                className="review-modal-close"
                                aria-label="Close review popup"
                                onClick={closeReviewPopup}
                            >
                                x
                            </button>
                        </div>
                        <div className="review-form">
                            <label htmlFor="review-rating">Rating</label>
                            <select
                                id="review-rating"
                                value={reviewForm.rating}
                                onChange={(event) => setReviewForm({ ...reviewForm, rating: event.target.value })}
                            >
                                {[1, 2, 3, 4, 5].map((rating) => (
                                    <option key={rating} value={rating}>{rating}</option>
                                ))}
                            </select>
                            <label htmlFor="review-comment">Comment</label>
                            <textarea
                                id="review-comment"
                                value={reviewForm.comment}
                                placeholder="Share your experience with this medicine"
                                onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })}
                            />
                        </div>
                        <div className="review-modal-actions">
                            <button type="button" className="review-cancel-btn" onClick={closeReviewPopup}>
                                Cancel
                            </button>
                            <button type="button" className="review-submit-btn" onClick={submitReview}>
                                Submit Review
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SearchedItems;
