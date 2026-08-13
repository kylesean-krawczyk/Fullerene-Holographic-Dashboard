import React from 'react';

interface HolographicProjectorProps {
  position: 'top' | 'bottom';
}

const HolographicProjector: React.FC<HolographicProjectorProps> = ({ position }) => {
  const isTop = position === 'top';
  
  return (
    <div
      className={`absolute ${isTop ? 'top-0' : 'bottom-0'} left-1/2 transform -translate-x-1/2 z-20`}
      style={{
        width: '400px',
        height: '120px',
        ...(isTop ? { top: '-60px' } : { bottom: '-60px' })
      }}
    >
      {/* Main projector base */}
      <div className="relative w-full h-full">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary-400/20 via-accent-400/30 to-primary-400/20 border-2 border-accent-400/50 shadow-2xl">
          <div className="absolute inset-2 rounded-full bg-gradient-to-r from-primary-600/30 via-accent-500/40 to-primary-600/30 border border-accent-300/60">
            {/* Inner core */}
            <div className="absolute inset-4 rounded-full bg-gradient-to-r from-accent-500/60 via-primary-400/70 to-accent-500/60 shadow-inner">
              <div className="absolute inset-2 rounded-full bg-gradient-to-r from-primary-300/80 via-accent-300/90 to-primary-300/80 animate-pulse">
                {/* Central light source */}
                <div className="absolute inset-3 rounded-full bg-gradient-to-r from-accent-200 via-primary-200 to-accent-200 shadow-lg animate-pulse" 
                     style={{ 
                       filter: 'blur(1px)',
                       boxShadow: `0 0 30px rgba(45, 212, 191, 0.8), 0 0 60px rgba(14, 165, 233, 0.6), inset 0 0 20px rgba(255, 255, 255, 0.3)`
                     }} />
              </div>
            </div>
          </div>
        </div>

        {/* Technical details and patterns */}
        <div className="absolute inset-0 rounded-full border-2 border-accent-300/30">
          {/* Circuit-like patterns */}
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-8 bg-gradient-to-t from-accent-400/60 to-transparent"
              style={{
                left: '50%',
                top: '50%',
                transformOrigin: '50% 60px',
                transform: `translate(-50%, -50%) rotate(${i * 45}deg)`,
              }}
            />
          ))}
        </div>

        {/* Glowing particles around the projector */}
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute w-1 h-1 bg-accent-300 rounded-full animate-pulse"
            style={{
              left: `${20 + Math.random() * 60}%`,
              top: `${20 + Math.random() * 60}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
              filter: 'blur(0.5px)',
              boxShadow: '0 0 8px rgba(45, 212, 191, 0.8)'
            }}
          />
        ))}

        {/* Energy field effect */}
        <div 
          className="absolute inset-0 rounded-full animate-spin"
          style={{ 
            animationDuration: '20s',
            background: `conic-gradient(from 0deg, transparent 0deg, rgba(45, 212, 191, 0.1) 90deg, transparent 180deg, rgba(14, 165, 233, 0.1) 270deg, transparent 360deg)`
          }}
        />
      </div>
    </div>
  );
};

export default HolographicProjector;