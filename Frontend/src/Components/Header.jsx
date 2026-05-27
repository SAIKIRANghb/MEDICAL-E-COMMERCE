import React, { useContext, useEffect, useState } from 'react';
import './header.css';
import { ContextData } from '../Context';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';
import { SearchContextCreate } from '../SearchContext';
import { CartContextCreate } from '../CartContext';
import { Badge } from 'antd';
import { apiFetch, clearToken, getToken } from '../api';

export default function Header() {
    const { userData, setUserData } = useContext(ContextData);
    const { setSearchItems, searchItem, setSearchItem, setSearchError } = useContext(SearchContextCreate);
    const { cartCount, setCartFromData, clearCartCount } = useContext(CartContextCreate);

    const [dropdownVisible, setDropdownVisible] = useState(false);
    const navigate = useNavigate();

    const onSubmit = async (e) => {
        e.preventDefault();
        const query = searchItem.trim();

        if (!query) {
            setSearchItems(null);
            setSearchError('');
            navigate('/');
            return;
        }

        navigate(`/?q=${encodeURIComponent(query)}`);
    };

    useEffect(() => {
        const UserDetails = async () => {
            if (!getToken()) {
                setUserData(null);
                clearCartCount();
                return;
            }
            try {
                const [profile, cart] = await Promise.all([
                    apiFetch('/users/me'),
                    apiFetch('/cart'),
                ]);
                setUserData(profile);
                setCartFromData(cart);
            } catch (err) {
                console.log(err);
                clearToken();
                setUserData(null);
                clearCartCount();
            }
        };

        UserDetails();

    }, [setUserData, setCartFromData, clearCartCount]);

    

    const toggleDropdown = () => {
        setDropdownVisible((prev) => !prev);
    };

    const logout = () => {
        clearToken();
        setUserData(null);
        clearCartCount();
        setSearchItems(null);
        setSearchItem('');
        setSearchError('');
        navigate('/login');
    };

    const handleLogoClick = () => {
        setSearchItems(null);
        setSearchItem('');
        setSearchError('');
        navigate('/'); 
    };

    return (
        <>
            <nav className="customer-nav">
                <div>
                    <Link to='/' style={{ textDecoration: "none" }}>
                        <h1 onClick={handleLogoClick} style={{ color: "black" }}>Logo</h1>
                    </Link>
                </div>
                <div className="search-container">
                    <form onSubmit={onSubmit} method='POST'>
                        <input 
                            type='text' 
                            placeholder='Search' 
                            value={searchItem} 
                            onChange={(e) => { setSearchItem(e.target.value) }} 
                        />
                        <button type='submit'>Search</button>
                    </form>
                </div>
                <div className='cart_profile'>
                    <div className='cart'>
                        <Link to='/cart'>
                            <Badge count={cartCount} showZero>
                                <ShoppingCartIcon fontSize='large' style={{ color: "black" }} />
                            </Badge>
                        </Link>
                    </div>


                    <div className='profile'>
                        {!userData?.name && (
                            <div className="auth-links">
                                <Link to="/login">Login</Link>
                                <Link to="/signup" className="signup-link">Signup</Link>
                                <Link to="/sellerLogin">Admin</Link>
                            </div>
                        )}
                        {userData?.name && (
                            <FaUser 
                                onClick={toggleDropdown} 
                                style={{ transform: "scale(2)", position: 'relative', top: '-0.3rem' }} 
                            />
                        )}
                        {dropdownVisible && (
                            <div className={`dropdown-menu ${dropdownVisible ? 'visible' : ''}`}>
                                <ul>
                                    
                                    <Link to='/userDashboard' style={{textDecoration: "none"}}><li>Profile</li></Link>
                                    <li onClick={logout}>Logout</li>
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </>
    );
}
