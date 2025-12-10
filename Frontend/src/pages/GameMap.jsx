import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import axios from 'axios';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom'; // Import Navigate

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

function GameMap({ user }) {
    const [spawns, setSpawns] = useState([]);
    const navigate = useNavigate(); // Hook for navigation
    
    const center = [37.52, -120.85]; 

    useEffect(() => {
        fetchSpawns();
    }, []);

    const fetchSpawns = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/spawns');
            setSpawns(res.data);
        } catch (error) {
            console.error("Error fetching spawns", error);
        }
    };

    // Redirect to Battle Page instead of instant capture
    const startBattle = (spawn) => {
        navigate('/battle', { state: { spawn: spawn } });
    };

    function MapClickHandler() {
        useMapEvents({
            click: (e) => {
                axios.post('http://localhost:3000/api/spawn', {
                    lat: e.latlng.lat,
                    lng: e.latlng.lng
                }).then(fetchSpawns);
            },
        });
        return null;
    }

    return (
        <MapContainer center={center} zoom={16} style={{ height: '100%', width: '100%' }}>
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
            />
            
            {spawns.map(spawn => (
                <Marker key={spawn.id} position={[spawn.lat, spawn.lng]}>
                    <Popup>
                        <div style={{ textAlign: 'center' }}>
                            <strong style={{ fontSize: '1.1em' }}>{spawn.name}</strong><br/>
                            <span style={{ color: '#666' }}>{spawn.rarity}</span><br/>
                            {/* Updated Button */}
                            <button 
                                onClick={() => startBattle(spawn)}
                                style={{ marginTop: '5px', background: '#e67e22', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                Battle! ⚔️
                            </button>
                        </div>
                    </Popup>
                </Marker>
            ))}
            
            <MapClickHandler />
        </MapContainer>
    );
}

export default GameMap;