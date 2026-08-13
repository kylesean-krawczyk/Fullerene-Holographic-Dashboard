import React, { useState } from 'react';

interface HolographicButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const HolographicButton: React.FC<HolographicButtonProps> = ({ 
  children, 
  onClick, 
  className = '' 
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = () => {
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 150);
    onClick?.();
  };

  return (
    <button
      className={`
        bg-transparent border border-holographic-cyan/50 text-holographic-cyan
        px-4 py-2 m-1 cursor-pointer uppercase text-xs tracking-wide
        transition-all duration-300 holo-button font-mono
        hover:bg-holographic-panelBg hover:shadow-[0_0_15px_rgba(0,255,255,0.5)]
        ${isPressed ? 'transform translate-y-0.5 scale-95' : 'hover:-translate-y-0.5'}
        ${className}
      `}
      onClick={handleClick}
    >
      {children}
    </button>
  );
};

export default HolographicButton;