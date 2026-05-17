import React, { useEffect, useState } from 'react';
import { socket } from '../socket';

const Reactions = () => {
  const [reactions, setReactions] = useState([]);

  useEffect(() => {
    const handleReaction = (data) => {
      // Add reaction to state with a slight random horizontal offset
      const newReaction = {
        ...data,
        leftOffset: Math.floor(Math.random() * 60) - 30 // -30px to +30px
      };
      
      setReactions(prev => [...prev, newReaction]);

      // Remove the reaction after animation completes (2s)
      setTimeout(() => {
        setReactions(prev => prev.filter(r => r.id !== data.id));
      }, 2000);
    };

    socket.on('reaction', handleReaction);
    return () => socket.off('reaction', handleReaction);
  }, []);

  return (
    <div className="floating-reactions-container">
      {reactions.map(r => (
        <div 
          key={r.id} 
          className="floating-reaction"
          style={{ 
            left: `calc(50% + ${r.leftOffset}px)`,
          }}
        >
          {r.reaction}
        </div>
      ))}
    </div>
  );
};

export default Reactions;
