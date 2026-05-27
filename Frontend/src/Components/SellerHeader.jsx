import React, { useContext, useEffect, useState } from 'react';
import './sellerHeader.css';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';
import { SellerContextData } from '../SellerContext';
import { clearSellerSession, getAdminProfile, hasSellerToken } from '../sellerApi';

export default function SellerHeader() {
    const { sellerData, setSellerData } = useContext(SellerContextData);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const loadAdminProfile = async () => {
            if (!hasSellerToken()) {
                navigate('/sellerLogin');
                return;
            }

            try {
                const profile = await getAdminProfile();
                if (profile.role !== 'ADMIN') {
                    throw new Error('Admin access is required');
                }
                setSellerData(profile);
                localStorage.setItem('sellerDetails', JSON.stringify(profile));
            } catch {
                clearSellerSession();
                navigate('/sellerLogin');
            }
        };

        loadAdminProfile();
    }, [navigate, setSellerData]);

    const logout = () => {
        clearSellerSession();
        setSellerData(null);
        navigate('/sellerLogin');
    };

    return (
        <nav className="seller-nav">
            <div className="seller-brand">
                <Link to='/dashboard' style={{ textDecoration: "none" }}>
                    <h1>Admin</h1>
                </Link>
            </div>
            <div className="seller-nav-spacer" />
            <div className='seller-profile-area'>
                <div className='seller-profile'>
                    {sellerData?.name && (
                        <FaUser
                            onClick={() => setDropdownVisible((prev) => !prev)}
                            className="seller-profile-icon"
                        />
                    )}
                    {dropdownVisible && (
                        <div className={`dropdown-menu ${dropdownVisible ? 'visible' : ''}`}>
                            <ul>
                                <li>{sellerData?.name}</li>
                                <li onClick={logout}>Logout</li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
