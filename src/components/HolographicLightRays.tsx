import React from 'react';

const HolographicLightRays: React.FC = () => {
  return (
    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
      {/* Main vertical light beam from top */}
      <div 
        className="absolute left-1/2 top-16 transform -translate-x-1/2 animate-pulse"
        style={{
          width: '8px',
          height: '35%',
          background: 'linear-gradient(to bottom, rgba(45, 212, 191, 0.8) 0%, rgba(14, 165, 233, 0.6) 50%, rgba(45, 212, 191, 0.3) 100%)',
          filter: 'blur(2px)',
          boxShadow: '0 0 20px rgba(45, 212, 191, 0.6), 0 0 40px rgba(14, 165, 233, 0.4)',
          animationDuration: '3s'
        }}
      />

      {/* Main vertical light beam from bottom */}
      <div 
        className="absolute left-1/2 bottom-16 transform -translate-x-1/2 animate-pulse"
        style={{
          width: '8px',
          height: '35%',
          background: 'linear-gradient(to top, rgba(45, 212, 191, 0.8) 0%, rgba(14, 165, 233, 0.6) 50%, rgba(45, 212, 191, 0.3) 100%)',
          filter: 'blur(2px)',
          boxShadow: '0 0 20px rgba(45, 212, 191, 0.6), 0 0 40px rgba(14, 165, 233, 0.4)',
          animationDuration: '3s',
          animationDelay: '1.5s'
        }}
      />

      {/* Converging light beams */}
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={`beam-${i}`}
          className="absolute animate-pulse"
          style={{
            left: '50%',
            top: '50%',
            width: '2px',
            height: '200px',
            background: `linear-gradient(to bottom, rgba(45, 212, 191, 0.4) 0%, rgba(14, 165, 233, 0.2) 50%, transparent 100%)`,
            transformOrigin: '50% 0%',
            transform: `translate(-50%, -50%) rotate(${i * 60}deg)`,
            filter: 'blur(1px)',
            animationDuration: `${4 + Math.random() * 2}s`,
            animationDelay: `${Math.random() * 2}s`
          }}
        />
      ))}

      {/* Holographic scan lines */}
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={`scanline-${i}`}
          className="absolute left-0 right-0 animate-pulse"
          style={{
            top: `${25 + i * 15}%`,
            height: '1px',
            background: 'linear-gradient(to right, transparent 0%, rgba(45, 212, 191, 0.6) 20%, rgba(14, 165, 233, 0.8) 50%, rgba(45, 212, 191, 0.6) 80%, transparent 100%)',
            filter: 'blur(0.5px)',
            animationDuration: `${2 + i * 0.5}s`,
            animationDelay: `${i * 0.3}s`
          }}
        />
      ))}

      {/* Floating energy particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={`energy-particle-${i}`}
          className="absolute w-1 h-1 rounded-full animate-bounce"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`,
            backgroundColor: Math.random() > 0.5 ? 'rgba(45, 212, 191, 0.8)' : 'rgba(14, 165, 233, 0.8)',
            filter: 'blur(0.5px)',
            boxShadow: `0 0 6px ${Math.random() > 0.5 ? 'rgba(45, 212, 191, 0.8)' : 'rgba(14, 165, 233, 0.8)'}`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 5}s`
          }}
        />
      ))}

      {/* Holographic grid overlay */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(45, 212, 191, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(45, 212, 191, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          animation: 'pulse 4s ease-in-out infinite'
        }}
      />

      {/* Central energy convergence point */}
      <div 
        className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full animate-pulse"
        style={{
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, rgba(45, 212, 191, 0.6) 30%, rgba(14, 165, 233, 0.4) 60%, transparent 100%)',
          filter: 'blur(2px)',
          boxShadow: '0 0 30px rgba(45, 212, 191, 0.8), 0 0 60px rgba(14, 165, 233, 0.6)',
          animationDuration: '2s'
        }}
      />
    </div>
  );
};

export default HolographicLightRays;