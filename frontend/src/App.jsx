import React, { useState, useEffect } from 'react';
import JoinScreen from './components/JoinScreen';
import Room from './components/Room';
import { socket } from './socket';

function App() {
  const [isInRoom, setIsInRoom] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, []);

  const handleJoinRoom = (room, user) => {
    setRoomId(room);
    setUsername(user);
    setIsInRoom(true);
    
    // Connect socket and emit join event
    socket.connect();
    socket.emit('join-room', { roomId: room, username: user });
  };

  const handleLeaveRoom = () => {
    socket.disconnect();
    setIsInRoom(false);
    setRoomId('');
  };

  return (
    <div className="app-container">
      {!isInRoom ? (
        <JoinScreen onJoin={handleJoinRoom} />
      ) : (
        <Room 
          roomId={roomId} 
          username={username} 
          onLeave={handleLeaveRoom} 
        />
      )}
    </div>
  );
}

export default App;
