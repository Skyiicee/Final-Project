import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Inventory({ user }) {
    const [creatures, setCreatures] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchInventory();
        }
    }, [user]);

    const fetchInventory = async () => {
        try {
            const res = await axios.get(`http://localhost:3000/api/inventory/${user.id}`);
            setCreatures(res.data);
        } catch (error) {
            console.error("Error loading inventory", error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return <div style={{ padding: '20px' }}>Please login to view inventory.</div>;
    if (loading) return <div style={{ padding: '20px' }}>Loading Collection...</div>;

    return (
        <div style={{ padding: '20px', background: '#ecf0f1', minHeight: '100%', color:'black' }}>
            <h2 style={{ color: '#2c3e50', marginBottom: '20px' }}>My Creature Collection ({creatures.length})</h2>
            
            {creatures.length === 0 ? (
                <p>You haven't captured any creatures yet! Go to the Map.</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' ,overflowY: 'auto'}}>
                    {creatures.map(creature => (
                        <div key={creature.id} style={{ background: 'white', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                            <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '10px' }}>
                                🐉
                            </div>
                            <h3 style={{ margin: '0 0 5px 0', textAlign: 'center' }}>{creature.name}</h3>
                            <div style={{ textAlign: 'center', color: '#7f8c8d', marginBottom: '10px' }}>
                                {creature.rarity}
                            </div>
                            <div style={{ background: '#f8f9fa', padding: '10px', borderRadius: '4px', fontSize: '0.9rem' }}>
                                <div><strong>CP:</strong> {creature.cp}</div>
                                <div><strong>ATK:</strong> {creature.base_stats.attack}</div>
                                <div><strong>DEF:</strong> {creature.base_stats.defense}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Inventory;