import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Battle({ user }) {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Get the enemy data passed from the Map
    const enemy = location.state?.spawn;

    const [myCreature, setMyCreature] = useState(null);
    const [enemyHp, setEnemyHp] = useState(enemy ? enemy.base_stats.hp : 100);
    const [myHp, setMyHp] = useState(100);
    const [log, setLog] = useState(["Battle Started!"]);
    const [turn, setTurn] = useState('PLAYER'); // PLAYER or ENEMY

    // Load Player's First Creature as their "Fighter"
    useEffect(() => {
        if (!user) navigate('/login');
        if (!enemy) navigate('/'); // If no enemy data, go back to map

        axios.get(`http://localhost:3000/api/inventory/${user.id}`).then(res => {
            if (res.data.length > 0) {
                setMyCreature(res.data[0]); // Pick first creature
                setMyHp(res.data[0].base_stats.hp);
            }
        });
    }, [user, enemy, navigate]);

    const addLog = (msg) => setLog(prev => [msg, ...prev]);

    const handleAttack = () => {
        if (turn !== 'PLAYER') return;

        // 1. Player Attacks
        const damage = Math.floor((myCreature.base_stats.attack / 2) + (Math.random() * 5));
        const newEnemyHp = Math.max(0, enemyHp - damage);
        setEnemyHp(newEnemyHp);
        addLog(`Your ${myCreature.name} dealt ${damage} DMG!`);

        if (newEnemyHp === 0) {
            addLog("Enemy fainted! You won XP.");
            setTimeout(() => navigate('/'), 2000);
            return;
        }

        // 2. Enemy Turn
        setTurn('ENEMY');
        setTimeout(() => {
            const enemyDmg = Math.floor((enemy.base_stats.attack / 2) + (Math.random() * 5));
            setMyHp(prev => Math.max(0, prev - enemyDmg));
            addLog(`Enemy ${enemy.name} dealt ${enemyDmg} DMG!`);
            setTurn('PLAYER');
        }, 1500);
    };

    const handleCapture = async () => {
        if (turn !== 'PLAYER') return;

        // Simple Capture Logic: Lower HP = Higher Chance
        const chance = (1 - (enemyHp / enemy.base_stats.hp)) + 0.2; // Base 20% + missing HP %
        
        addLog("Throwing Capture Device...");

        if (Math.random() < chance) {
            try {
                await axios.post('http://localhost:3000/api/capture', {
                    playerId: user.id,
                    spawnId: enemy.id
                });
                addLog("Gotcha! Creature captured.");
                setTimeout(() => navigate('/inventory'), 1500);
            } catch (e) {
                addLog("Error capturing.");
            }
        } else {
            addLog("It broke free!");
            setTurn('ENEMY'); // Enemy gets free hit
            setTimeout(() => {
                const enemyDmg = 10;
                setMyHp(prev => Math.max(0, prev - enemyDmg));
                addLog(`Enemy attacked you for ${enemyDmg} DMG!`);
                setTurn('PLAYER');
            }, 1500);
        }
    };

    if (!myCreature) return <div style={{padding:20}}>Loading your creature...</div>;

    return (
        <div style={{ padding: '20px', height: '100%', background: 'linear-gradient(to bottom, #87CEEB, #f0f0f0)' , color:'black' }}>
            
            {/* ENEMY AREA */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '20px' }}>
                <div style={{ background: 'rgba(255,255,255,0.8)', padding: '15px', borderRadius: '10px', width: '200px' }}>
                    <h3>{enemy.name} <span style={{fontSize:'0.8em', color:'#666'}}>Lv.5</span></h3>
                    <div style={{ background: '#ddd', height: '10px', borderRadius: '5px' }}>
                        <div style={{ 
                            width: `${(enemyHp / enemy.base_stats.hp) * 100}%`, 
                            background: enemyHp < 20 ? 'red' : 'green', 
                            height: '100%', 
                            borderRadius: '5px',
                            transition: 'width 0.5s' 
                        }}/>
                    </div>
                    <div style={{ textAlign: 'right', marginTop: '5px' }}>{enemyHp}/{enemy.base_stats.hp} HP</div>
                </div>
                <div style={{ fontSize: '5rem', marginLeft: '20px' }}>🦖</div>
            </div>

            {/* PLAYER AREA */}
            <div style={{ display: 'flex', alignItems: 'flex-end', padding: '20px', marginTop: '50px' }}>
                <div style={{ fontSize: '5rem', marginRight: '20px', transform: 'scaleX(-1)' }}>🐉</div>
                <div style={{ background: 'rgba(255,255,255,0.8)', padding: '15px', borderRadius: '10px', width: '200px' }}>
                    <h3>{myCreature.name} <span style={{fontSize:'0.8em', color:'#666'}}>Lv.1</span></h3>
                    <div style={{ background: '#ddd', height: '10px', borderRadius: '5px' }}>
                        <div style={{ 
                            width: `${(myHp / myCreature.base_stats.hp) * 100}%`, 
                            background: myHp < 20 ? 'red' : 'green', 
                            height: '100%', 
                            borderRadius: '5px',
                            transition: 'width 0.5s' 
                        }}/>
                    </div>
                    <div style={{ textAlign: 'right', marginTop: '5px' }}>{myHp}/{myCreature.base_stats.hp} HP</div>
                </div>
            </div>

            {/* CONTROLS */}
            <div style={{ background: 'white', padding: '15px', borderRadius: '10px', marginTop: '20px', boxShadow: '0 -2px 10px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <button 
                        onClick={handleAttack} 
                        disabled={turn !== 'PLAYER'}
                        style={{ flex: 1, padding: '15px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '5px', opacity: turn !== 'PLAYER' ? 0.5 : 1 }}
                    >
                        ⚔️ Attack
                    </button>
                    <button 
                        onClick={handleCapture} 
                        disabled={turn !== 'PLAYER'}
                        style={{ flex: 1, padding: '15px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '5px', opacity: turn !== 'PLAYER' ? 0.5 : 1 }}
                    >
                        🕸️ Capture
                    </button>
                    <button onClick={() => navigate('/')} style={{ flex: 1, padding: '15px', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '5px' }}>
                        🏃 Run
                    </button>
                </div>
                <div style={{ height: '80px', overflowY: 'auto', background: '#f8f9fa', padding: '10px', borderRadius: '5px', fontSize: '0.9rem' }}>
                    {log.map((l, i) => <div key={i}>{l}</div>)}
                </div>
            </div>
        </div>
    );
}

export default Battle;