import React, { useEffect, useState } from 'react';

const HolographicHUD: React.FC = () => {
  const [currentTime, setCurrentTime] = useState('');
  const [coordinates] = useState({ x: 127.3, y: 89.7, z: 45.2 });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const futuristicTime = `2087.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} - ${now.toTimeString().split(' ')[0]}`;
      setCurrentTime(futuristicTime);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Coordinate Display */}
      <div className="absolute top-2.5 right-2.5 text-xs uppercase tracking-wide font-mono z-30" style={{ color: 'rgba(0, 255, 255, 0.8)' }}>
        X: <span style={{ color: '#00ff88' }}>{coordinates.x}</span> Y: <span style={{ color: '#00ff88' }}>{coordinates.y}</span> Z: <span style={{ color: '#00ff88' }}>{coordinates.z}</span>
      </div>

      {/* Status Indicator */}
      <div className="absolute bottom-2.5 left-2.5 text-xs uppercase tracking-wide font-mono z-30" style={{ color: 'rgba(0, 255, 255, 0.8)' }}>
        STATUS: <span style={{ color: '#00ff88' }}>OPERATIONAL</span>
      </div>

      {/* System Time */}
      <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 text-sm font-mono z-30" style={{ color: '#00ff88' }}>
        {currentTime}
      </div>
    </>
  );
};

export default HolographicHUD;