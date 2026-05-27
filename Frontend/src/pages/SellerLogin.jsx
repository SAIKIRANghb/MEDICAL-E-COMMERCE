import './SellerLogin.css';
import IMAGE from "../assets/MedicineGif.gif";
import IMAGE_2 from "../assets/Medicine2Gif.gif";
import { FaUser, FaLock } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useContext, useState } from 'react';
import { SellerContextData } from '../SellerContext';
import { loginAdmin } from '../sellerApi';

export default function SellerLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setSellerData } = useContext(SellerContextData);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const profile = await loginAdmin(email, password);
      setSellerData(profile);
      localStorage.setItem('sellerDetails', JSON.stringify(profile));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <div>
      <div className="Back-ground-image">
        <img src={IMAGE} alt="img" className="img" />
        <img src={IMAGE_2} alt="img" className="img2" />
      </div>

      <div className="wrapper">
        <form onSubmit={onSubmit}>
          <h1>Admin Login</h1>
          <div className="input-box">
            <input
              type="email"
              name="email"
              style={{ paddingLeft: '1rem' }}
              placeholder="Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <FaUser className="icon" />
          </div>
          <div className="input-box">
            <input
              type="password"
              name="password"
              style={{ paddingLeft: '1rem' }}
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <FaLock className="icon" />
          </div>

          <button type="submit">Login</button>

          <div style={{ color: 'red', fontWeight: '800', position: 'relative', top: '1rem', left: '8rem' }}>
            {error}
          </div>
        </form>
      </div>
    </div>
  );
}
