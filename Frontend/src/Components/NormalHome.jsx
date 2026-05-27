import React, { useContext, useEffect, useRef, useState } from 'react';
import './normalHome.css';
import Card from './Card_med';
import Category from './Category';
import { apiAssetUrl, apiFetch } from '../api';
import { useNavigate } from 'react-router-dom';
import { CartContextCreate } from '../CartContext';
import { Toast } from 'primereact/toast';

const NormalHome = () => {
  const [products, setProducts] = useState([]);
  const [productPageInfo, setProductPageInfo] = useState({
    page: 0,
    size: 6,
    totalElements: 0,
    totalPages: 0,
  });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const navigate = useNavigate();
  const { refreshCartCount } = useContext(CartContextCreate);
  const toast = useRef(null);
  const topDealsRef = useRef(null);

  const loadProducts = async (nextPage = productPageInfo.page) => {
      try {
        const productData = await apiFetch(`/products?page=${nextPage}&size=${productPageInfo.size}`);
        setProducts(productData?.content || []);
        setProductPageInfo({
          page: productData?.page || 0,
          size: productData?.size || productPageInfo.size,
          totalElements: productData?.totalElements || 0,
          totalPages: productData?.totalPages || 0,
        });
        setError('');
      } catch (err) {
        setError(err.message || 'Unable to load products');
        toast.current?.show({
          severity: 'error',
          summary: 'Unable to load products',
          detail: err.message || 'Please try again.',
          life: 2500,
        });
      }
    };

  useEffect(() => {
    loadProducts(0);
  }, []);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categoryData = await apiFetch('/products/categories');
        setCategories(categoryData || []);
        setError('');
      } catch (err) {
        setError(err.message || 'Unable to load categories');
      }
    };

    loadCategories();
  }, []);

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

  const viewDetails = async (productId) => {
    try {
        const [product, productReviews] = await Promise.all([
          apiFetch(`/products/${productId}`),
        apiFetch(`/reviews/product/${productId}?page=0&size=10`),
      ]);
      setSelectedProduct(product);
        setReviews(productReviews?.content || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load product details');
      toast.current?.show({
        severity: 'error',
        summary: 'Details unavailable',
        detail: err.message || 'Unable to load product details',
        life: 2500,
      });
    }
  };

  return (
    <div>
      <Toast ref={toast} />
      <div className='image' style={{position: 'relative'}}>
        <div className="hero-section">
          <div className="content">
            <h5 className="subheading">WE'RE THE PHARMEDIC</h5>
            <h1 className="main-heading">Delivering Wellness with Every Prescription</h1>
            <p className="description">
              Quality medicines and wellness essentials delivered with care.
            </p>
            <button className="btn" onClick={() => topDealsRef.current?.scrollIntoView({ behavior: 'smooth' })}>Discover More</button>
          </div>
        </div>
      </div>

      <div className='trending' ref={topDealsRef}>
        <div className='compo'>Top Deals</div>
        <p className="section-subtitle">Quick picks from active and restocked medicines.</p>
        <hr className='line_below' />
        {error && <p className="error">{error}</p>}
        <div className='trending_medinces'>
          {products.map((product) => (
            <div style={{margin: '1rem'}} className='item' key={product.id}>
              <Card
                image={apiAssetUrl(product.imageUrls?.[0]) || '/product-photo-37909522022105225.webp'}
                price={`Rs ${Number(product.price).toFixed(2)}`}
                content={product.name}
                category={product.category}
                status={product.status}
                onAddToCart={() => addToCart(product.id)}
                onViewDetails={() => viewDetails(product.id)}
              />
            </div>
          ))}
        </div>
        {products.length > 0 && (
          <div className="home-pagination">
            <button
              disabled={productPageInfo.page === 0}
              onClick={() => loadProducts(productPageInfo.page - 1)}
            >
              Prev
            </button>
            <span>
              Page {productPageInfo.totalPages === 0 ? 0 : productPageInfo.page + 1} of {productPageInfo.totalPages}
              {productPageInfo.totalElements > 0 && ` (${productPageInfo.totalElements} products)`}
            </span>
            <button
              disabled={productPageInfo.page + 1 >= productPageInfo.totalPages}
              onClick={() => loadProducts(productPageInfo.page + 1)}
            >
              Next
            </button>
          </div>
        )}
        {selectedProduct && (
          <div className="trending">
            <div className="compo">{selectedProduct.name}</div>
            <p>{selectedProduct.description}</p>
            {selectedProduct.imageUrls?.[0] && (
              <img
                src={apiAssetUrl(selectedProduct.imageUrls[0])}
                alt={selectedProduct.name}
                style={{ maxWidth: '220px', borderRadius: '8px' }}
              />
            )}
            <p>SKU: {selectedProduct.sku}</p>
            <p>Status: {selectedProduct.status}</p>
            <p>Price: Rs {Number(selectedProduct.price).toFixed(2)}</p>
            <h3>Reviews</h3>
            {reviews.length === 0 ? (
              <p>No reviews yet.</p>
            ) : (
              reviews.map((review) => (
                <p key={review.id}>{review.rating}/5 - {review.comment}</p>
              ))
            )}
          </div>
        )}
      </div>

      <div className='trending'>
        <div className='compo'>Shop By Category</div>
        <p className="section-subtitle">Browse by care need and find medicines faster.</p>
        <hr className='line_below' />
        {categories.length === 0 ? (
          <p className="section-empty">No categories available yet.</p>
        ) : (
        <div className='trending_medinces'>
          {categories.map((category) => (
            <div style={{margin: '1rem'}} className='item' key={category}>
              <Category
                image="/product-photo-37909522022105225.webp"
                content={category}
                onClick={() => navigate(`/?category=${encodeURIComponent(category)}`)}
              />
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
};

export default NormalHome;
