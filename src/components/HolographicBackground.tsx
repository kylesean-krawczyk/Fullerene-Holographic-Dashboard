import React, { useEffect, useState } from 'react';

const HolographicBackground: React.FC = () => {
  const [particles, setParticles] = useState<Array<{ id: number; left: number; duration: number; delay: number }>>([]);

  useEffect(() => {
    const createParticle = () => {
      const newParticle = {
        id: Date.now() + Math.random(),
        left: Math.random() * 100,
        duration: Math.random() * 3 + 5,
        delay: Math.random() * 2
      };

      setParticles(prev => [...prev, newParticle]);

      // Remove particle after animation completes
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== newParticle.id));
      }, 8000);
    };

    const interval = setInterval(createParticle, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Animated Grid Background */}
      <div 
        className="absolute inset-0 animate-grid-pulse z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      />

      {/* Scanning Line Effect */}
      <div 
        className="absolute top-0 left-0 right-0 h-0.5 z-20 animate-scan-line"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.8), transparent)'
        }}
      />

      {/* Floating Particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute w-0.5 h-0.5 bg-holographic-cyan rounded-full opacity-70 animate-particle-float"
          style={{
            left: `${particle.left}vw`,
            animationDuration: `${particle.duration}s`,
            animationDelay: `${particle.delay}s`
          }}
        />
      ))}
    </>
  );
};

export default HolographicBackground;