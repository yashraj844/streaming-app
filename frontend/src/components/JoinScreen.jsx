import React, { useState } from 'react';
import { Play } from 'lucide-react';

const JoinScreen = ({ onJoin }) => {
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (roomId.trim() && username.trim()) {
      onJoin(roomId.trim(), username.trim());
    }
  };

  const generateRoomId = () => {
    const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomId(randomId);
  };

  return (
    <div className="join-screen fade-in">
      <div className="join-card">
        <h1>Watch Party</h1>
        <p>Watch movies in sync with your friends.</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Your Name</label>
            <input
              id="username"
              type="text"
              className="input-field"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="roomId">Room Code</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                id="roomId"
                type="text"
                className="input-field"
                placeholder="Enter room code"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                required
              />
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={generateRoomId}
                title="Generate Random Room"
              >
                New
              </button>
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
            <Play size={20} /> Join Room
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinScreen;
