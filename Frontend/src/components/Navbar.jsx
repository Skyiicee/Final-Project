import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ user, setUser }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Clear user state
        setUser(null);
        // Redirect to login
        navigate('/login');
    };

    return (
        <nav style={{ 
            padding: '15px 20px', 
            background: '#2c3e50', 
            color: 'white', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
            zIndex: 1000 // Ensure it stays on top of the map
        }}>
            {/* Logo / Home Link */}
            <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '1.2rem', fontWeight: 'bold' }}>
                CampusQuest 🗺️
            </Link>

            {/* Right Side Menu */}
            <div>
                {user ? (
                    <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                        {/* Navigation Links */}
                        <Link to="/" style={{ color: '#ecf0f1', textDecoration: 'none', fontWeight: '500' }}>
                            Map
                        </Link>
                        <Link to="/inventory" style={{ color: '#ecf0f1', textDecoration: 'none', fontWeight: '500' }}>
                            Inventory
                        </Link>
                        
                        <span style={{ color: '#95a5a6' }}>|</span>
                        
                        {/* User Info */}
                        <span style={{ fontSize: '0.9rem' }}>
                            👤 {user.username} <span style={{ color: '#f1c40f' }}>(Lv. {user.level})</span>
                        </span>
                        
                        {/* Logout Button */}
                        <button 
                            onClick={handleLogout}
                            style={{ 
                                padding: '6px 12px', 
                                background: '#e74c3c', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: '4px', 
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            Logout
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
                        <span style={{ color: '#95a5a6' }}>|</span>
                        <Link to="/register" style={{ color: 'white', textDecoration: 'none' }}>Register</Link>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;