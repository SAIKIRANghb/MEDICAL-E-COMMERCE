import React, { useEffect, useState } from "react";
import "./userUpdateuser.css";
import Sidebar from "../Components/UserSidebar.jsx";
import { apiFetch } from "../api.js";

const emptyAddress = {
  type: "SHIPPING",
  line1: "",
  line2: "",
  city: "",
  state: "",
  zip: "",
  country: "",
};
const MAX_ADDRESSES = 5;

const UserUpdateUser = () => {
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [address, setAddress] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadAddresses = async () => {
    try {
      setIsLoading(true);
      const addressData = await apiFetch('/users/addresses');
      setAddresses(addressData || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to load addresses');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress({
      ...address,
      [name]: value,
    });
  };

  const startEdit = (savedAddress) => {
    setEditingAddressId(savedAddress.id);
    setAddress({
      type: savedAddress.type || "SHIPPING",
      line1: savedAddress.line1 || "",
      line2: savedAddress.line2 || "",
      city: savedAddress.city || "",
      state: savedAddress.state || "",
      zip: savedAddress.zip || "",
      country: savedAddress.country || "",
    });
    setSuccess(null);
    setError(null);
  };

  const resetForm = () => {
    setEditingAddressId(null);
    setAddress(emptyAddress);
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    if (!editingAddressId && addresses.length >= MAX_ADDRESSES) {
      setError(`You can save up to ${MAX_ADDRESSES} addresses`);
      setSuccess(null);
      return;
    }

    try {
      setIsSaving(true);
      const saved = await apiFetch(
        editingAddressId ? `/users/addresses/${editingAddressId}` : '/users/addresses',
        {
          method: editingAddressId ? 'PUT' : 'POST',
          body: JSON.stringify(address),
        }
      );

      setAddresses((current) => {
        if (!editingAddressId) {
          return [...current, saved];
        }
        return current.map((currentAddress) => currentAddress.id === saved.id ? saved : currentAddress);
      });
      resetForm();
      setSuccess(editingAddressId ? 'Address updated successfully' : 'Address added successfully');
      setError(null);
    } catch (err) {
      setSuccess(null);
      setError(err.message || 'Unable to save address');
    } finally {
      setIsSaving(false);
    }
  };

  const addressLimitReached = !editingAddressId && addresses.length >= MAX_ADDRESSES;

  return (
    <div className="address-page">
      <Sidebar />
      <main className="address-container">
        <section className="address-panel">
          <div className="address-header">
            <p>Account</p>
            <h2>Delivery Addresses</h2>
          </div>

          {error && <p className="address-error">{error}</p>}
          {success && <p className="address-success">{success}</p>}
          {isLoading && <p className="address-loading"><span className="loader-dot" />Loading addresses...</p>}
          <p className="address-limit">{addresses.length} of {MAX_ADDRESSES} addresses saved</p>

          <div className="saved-addresses">
            {!isLoading && addresses.length === 0 ? (
              <p className="empty-address">No addresses saved.</p>
            ) : (
              addresses.map((savedAddress) => (
                <article key={savedAddress.id} className="address-card">
                  <div>
                    <strong>{savedAddress.type}</strong>
                    <p>
                      {savedAddress.line1}
                      {savedAddress.line2 ? `, ${savedAddress.line2}` : ''}, {savedAddress.city}, {savedAddress.state}, {savedAddress.zip}, {savedAddress.country}
                    </p>
                  </div>
                  <button type="button" onClick={() => startEdit(savedAddress)}>Edit</button>
                </article>
              ))
            )}
          </div>

          <form className="address-form" onSubmit={saveAddress}>
            <h3>{editingAddressId ? 'Edit address' : 'Add address'}</h3>
            {addressLimitReached && (
              <p className="address-limit-message">Address limit reached. Edit an existing address to make changes.</p>
            )}
            <div className="formGroup">
              <label htmlFor="type">Type</label>
              <select id="type" name="type" value={address.type} onChange={handleAddressChange} disabled={addressLimitReached || isSaving}>
                <option value="SHIPPING">Shipping</option>
                <option value="BILLING">Billing</option>
              </select>
            </div>
            {["line1", "line2", "city", "state", "zip", "country"].map((field) => (
              <div className="formGroup" key={field}>
                <label htmlFor={field}>{field}</label>
                <input
                  type="text"
                  id={field}
                  name={field}
                  value={address[field]}
                  onChange={handleAddressChange}
                  required={field !== "line2"}
                  disabled={addressLimitReached || isSaving}
                />
              </div>
            ))}
            <div className="address-actions">
              {editingAddressId && (
                <button type="button" className="secondaryButton" onClick={resetForm}>Cancel</button>
              )}
              <button type="submit" className="submitButton" disabled={addressLimitReached || isSaving}>
                {isSaving ? 'Saving...' : editingAddressId ? 'Update Address' : 'Add Address'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default UserUpdateUser;
