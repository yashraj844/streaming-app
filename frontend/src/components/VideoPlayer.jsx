import React, { useState, useEffect, useRef } from 'react';
import { socket } from '../socket';

const SYNC_THRESHOLD = 1.0; // max allowed drift in seconds

const VideoPlayer = ({ roomId, videoUrl, setVideoUrl }) => {
  const videoRef = useRef(null);
  const [urlInput, setUrlInput] = useState('');
  
  // Use a timestamp to ignore local events that fire immediately after a remote action
  const lastRemoteActionTime = useRef(0);

  const markRemoteAction = () => {
    lastRemoteActionTime.current = Date.now();
  };

  const isEcho = () => {
    // If a remote action happened within the last 800ms, consider this event an echo
    return Date.now() - lastRemoteActionTime.current < 800;
  };

  useEffect(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;

    // --- Socket Listeners ---
    
    const handlePlay = ({ currentTime }) => {
      markRemoteAction();
      if (Math.abs(video.currentTime - currentTime) > SYNC_THRESHOLD) {
        video.currentTime = currentTime;
      }
      video.play().catch(e => console.error("Play prevented:", e));
    };

    const handlePause = ({ currentTime }) => {
      markRemoteAction();
      if (Math.abs(video.currentTime - currentTime) > SYNC_THRESHOLD) {
        video.currentTime = currentTime;
      }
      video.pause();
    };

    const handleSeek = ({ currentTime }) => {
      markRemoteAction();
      if (Math.abs(video.currentTime - currentTime) > SYNC_THRESHOLD) {
        video.currentTime = currentTime;
      }
    };

    const handleSyncTime = ({ currentTime, paused }) => {
      // Ignore sync events if we are actively seeking, otherwise it pulls us back!
      if (video.seeking) return;

      // Drift correction: if we are too far behind or ahead, snap to host time
      if (Math.abs(video.currentTime - currentTime) > SYNC_THRESHOLD) {
        markRemoteAction();
        video.currentTime = currentTime;
      }
      
      // State correction
      if (paused !== undefined) {
        if (paused && !video.paused) {
          markRemoteAction();
          video.pause();
        } else if (!paused && video.paused) {
          markRemoteAction();
          video.play().catch(() => {});
        }
      }
    };

    const handleRequestSync = () => {
      // Send current state to newly joined users
      socket.emit('sync-time', { 
        roomId, 
        currentTime: video.currentTime,
        paused: video.paused 
      });
    };

    socket.on('play', handlePlay);
    socket.on('pause', handlePause);
    socket.on('seek', handleSeek);
    socket.on('sync-time', handleSyncTime);
    socket.on('request-sync', handleRequestSync);

    // --- Periodic sync emitter ---
    const syncInterval = setInterval(() => {
      // Do not broadcast sync-time if we are currently seeking, to prevent broadcasting old times
      if (!video.seeking) {
        socket.emit('sync-time', { 
          roomId, 
          currentTime: video.currentTime,
          paused: video.paused 
        });
      }
    }, 3000); // Send sync every 3 seconds unconditionally

    return () => {
      socket.off('play', handlePlay);
      socket.off('pause', handlePause);
      socket.off('seek', handleSeek);
      socket.off('sync-time', handleSyncTime);
      socket.off('request-sync', handleRequestSync);
      clearInterval(syncInterval);
    };
  }, [roomId, videoUrl]);

  // --- Local Video Event Handlers ---

  const onPlay = () => {
    if (isEcho()) return;
    socket.emit('play', { roomId, currentTime: videoRef.current.currentTime });
  };

  const onPause = () => {
    if (isEcho()) return;
    socket.emit('pause', { roomId, currentTime: videoRef.current.currentTime });
  };

  const onSeeked = () => {
    if (isEcho()) return;
    socket.emit('seek', { roomId, currentTime: videoRef.current.currentTime });
  };

  const handleUrlSubmit = (e) => {
    e.preventDefault();
    if (urlInput.trim()) {
      const newUrl = urlInput.trim();
      setVideoUrl(newUrl);
      socket.emit('set-video-url', { roomId, url: newUrl });
    }
  };

  return (
    <div className="video-wrapper">
      {!videoUrl ? (
        <div className="video-input-overlay">
          <div className="video-input-card">
            <h3>Start the Party</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Paste a direct video URL (e.g. .mp4) to begin watching.
            </p>
            <form onSubmit={handleUrlSubmit} style={{ display: 'flex', gap: '8px' }}>
              <input
                type="url"
                className="input-field"
                placeholder="https://example.com/video.mp4"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary">
                Load
              </button>
            </form>
          </div>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={videoUrl}
          className="video-player"
          controls
          onPlay={onPlay}
          onPause={onPause}
          onSeeked={onSeeked}
          playsInline
        />
      )}
    </div>
  );
};

export default VideoPlayer;
