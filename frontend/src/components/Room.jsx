import React, { useState, useEffect } from 'react';
import { LogOut, Users } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import Chat from './Chat';
import Reactions from './Reactions';
import { socket } from '../socket';

const Room = ({ roomId, username, onLeave }) => {
  const [users, setUsers] = useState([]);
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    const handleRoomUsers = ({ users, videoUrl: roomVideoUrl }) => {
      setUsers(users);
      if (roomVideoUrl && !videoUrl) {
        setVideoUrl(roomVideoUrl);
      }
    };

    const handleVideoUrlUpdated = (url) => {
      setVideoUrl(url);
    };

    socket.on('room-users', handleRoomUsers);
    socket.on('video-url-updated', handleVideoUrlUpdated);

    return () => {
      socket.off('room-users', handleRoomUsers);
      socket.off('video-url-updated', handleVideoUrlUpdated);
    };
  }, [videoUrl]);

  return (
    <div className="room-container fade-in">
      <header className="room-header">
        <div className="room-header-title">
          <span>Watch Party</span>
          <span className="room-header-code">{roomId}</span>
        </div>
        
        <div className="room-header-actions">
          <div className="users-count" title={`${users.length} connected`}>
            <div className="indicator"></div>
            <Users size={16} />
            <span>{users.length}</span>
          </div>
          
          <button className="btn btn-secondary" onClick={onLeave} style={{ padding: '8px 16px' }}>
            <LogOut size={16} /> Leave
          </button>
        </div>
      </header>

      <div className="room-body">
        <main className="main-content">
          <VideoPlayer 
            roomId={roomId} 
            videoUrl={videoUrl} 
            setVideoUrl={setVideoUrl} 
          />
          <Reactions />
        </main>
        
        <Chat roomId={roomId} username={username} />
      </div>
    </div>
  );
};

export default Room;
