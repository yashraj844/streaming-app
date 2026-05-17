import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { socket } from '../socket';

const Chat = ({ roomId, username }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const handleMessage = (msg) => {
      setMessages(prev => [...prev, msg]);
    };

    socket.on('chat-message', handleMessage);

    // Initial system message
    setMessages([
      { id: 'sys1', system: true, text: 'Welcome to the watch party!' }
    ]);

    return () => socket.off('chat-message', handleMessage);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (input.trim()) {
      socket.emit('chat-message', {
        roomId,
        username,
        text: input.trim()
      });
      setInput('');
    }
  };

  const sendReaction = (emoji) => {
    socket.emit('reaction', { roomId, reaction: emoji, username });
  };

  return (
    <div className="chat-sidebar">
      <div className="reactions-bar">
        {['😂', '❤️', '🔥', '😭', '👀'].map(emoji => (
          <button
            key={emoji}
            className="reaction-btn"
            onClick={() => sendReaction(emoji)}
            title={`React with ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`chat-message ${msg.system ? 'system' : msg.username === username ? 'self' : ''}`}
          >
            {!msg.system && msg.username !== username && (
              <div className="msg-header">{msg.username}</div>
            )}
            <div className="msg-bubble">
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-area" onSubmit={sendMessage}>
        <input
          type="text"
          className="input-field"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="send-btn" disabled={!input.trim()}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default Chat;
