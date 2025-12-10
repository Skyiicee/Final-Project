import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import GameMap from './pages/GameMap';
import Login from './pages/Login';
import Register from './pages/Register';
import Inventory from './pages/Inventory';
import Battle from './pages/Battle';
import 'leaflet/dist/leaflet.css';

function App() {
    const [user, setUser] = useState(null);

    return (
        <Router>
            <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
                <Navbar user={user} setUser={setUser} />
                <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                    <Routes>
                        <Route 
                            path="/" 
                            element={user ? <GameMap user={user} /> : <Navigate to="/login" replace />} 
                        />
                        <Route 
                            path="/inventory" 
                            element={user ? <Inventory user={user} /> : <Navigate to="/login" replace />} 
                        />
                        {/* New Battle Route */}
                        <Route 
                            path="/battle" 
                            element={user ? <Battle user={user} /> : <Navigate to="/login" replace />} 
                        />
                        <Route 
                            path="/login" 
                            element={user ? <Navigate to="/" replace /> : <Login setUser={setUser} />} 
                        />
                        <Route 
                            path="/register" 
                            element={user ? <Navigate to="/" replace /> : <Register setUser={setUser} />} 
                        />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;