import "./SellerAddMedicine.css";
import SellerSidebar from "../Components/SellerSidebar.jsx";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createAdminProduct, listProductCategories } from "../sellerApi";

const SellerAddMedicine = () => {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [initialStock, setInitialStock] = useState("");
  const [maxPurchaseQuantity, setMaxPurchaseQuantity] = useState("10");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [images, setImages] = useState([]);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const productCategories = await listProductCategories();
        setCategories(productCategories || []);
        setCategory((currentCategory) => currentCategory || productCategories?.[0] || "");
      } catch (err) {
        setError(err.message || "Failed to load categories");
      }
    };

    loadCategories();
  }, []);

  useEffect(() => {
    const urls = images.map((image) => URL.createObjectURL(image));
    setPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await createAdminProduct(
        {
          sku,
          name,
          category,
          description,
          price: Number(price),
          status,
          maxPurchaseQuantity: Number(maxPurchaseQuantity),
          initialStock: Number(initialStock),
        },
        images
      );

      setMessage("Medicine added successfully");
      setName("");
      setSku("");
      setCategory(categories[0] || "");
      setPrice("");
      setInitialStock("");
      setMaxPurchaseQuantity("10");
      setDescription("");
      setStatus("ACTIVE");
      setImages([]);
      setFileInputKey((key) => key + 1);
    } catch (err) {
      setError(err.message || "Failed to add medicine");
      if ((err.message || "").toLowerCase().includes("admin")) {
        navigate('/sellerLogin');
      }
    }
  };

  return (
    <div className="new">
      <SellerSidebar />
      <div className="newContainer">
        <div className="top">
          <div>
            <p className="form-eyebrow">Admin inventory</p>
            <h1>Add medicine</h1>
          </div>
          <button type="button" className="ghost-button" onClick={() => navigate('/updateMedicine')}>
            Back to inventory
          </button>
        </div>
        <div className="bottom">
          <div className="left">
            {previewUrls[0] ? (
              <img src={previewUrls[0]} alt="Selected medicine" />
            ) : (
              <div className="imagePlaceholder">No photo selected</div>
            )}
            {previewUrls.length > 1 && (
              <div className="previewGrid">
                {previewUrls.slice(1).map((url) => (
                  <img key={url} src={url} alt="Medicine preview" className="previewImage" />
                ))}
              </div>
            )}
          </div>
          <div className="right">
            <form onSubmit={handleSubmit}>
              <div className="formInput">
                <label>Medicine Name</label>
                <input
                  type="text"
                  placeholder="Medicine Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="formInput">
                <label>SKU</label>
                <input
                  type="text"
                  placeholder="SKU"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  required
                />
              </div>
              <div className="formInput">
                <label>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  {!categories.length && (
                    <option value="">No categories available</option>
                  )}
                  {categories.map((productCategory) => (
                    <option key={productCategory} value={productCategory}>
                      {productCategory}
                    </option>
                  ))}
                </select>
              </div>
              <div className="formInput">
                <label>Medicine Photos</label>
                <input
                  key={fileInputKey}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setImages(Array.from(e.target.files || []))}
                />
                <span className="fieldHint">Upload clear product photos. You can select more than one.</span>
              </div>
              <div className="formInput">
                <label>Price</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Cost"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
              <div className="formInput">
                <label>Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Stock"
                  value={initialStock}
                  onChange={(e) => setInitialStock(e.target.value)}
                  required
                />
              </div>
              <div className="formInput">
                <label>Max Purchase Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={maxPurchaseQuantity}
                  onChange={(e) => setMaxPurchaseQuantity(e.target.value)}
                  required
                />
              </div>
              <div className="formInput">
                <label>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="ACTIVE">Active</option>
                  <option value="DISCONTINUED">Discontinued</option>
                  <option value="OUT_OF_STOCK">Out of Stock</option>
                </select>
              </div>
              <div className="formInput">
                <label>Description of Medicine</label>
                <textarea
                  rows="10"
                  placeholder="Description of the Medicine"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              {error && <p className="formMessage errorMessage">{error}</p>}
              {message && <p className="formMessage successMessage">{message}</p>}
              <button type="submit" disabled={!category}>Add Medicine</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerAddMedicine;
