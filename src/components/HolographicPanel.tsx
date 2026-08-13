import React, { ReactNode, useState } from 'react';

interface HolographicPanelProps {
  header: string;
  content: ReactNode;
  className?: string;
  position: 'top-left' | 'top-right' | 'left' | 'right' | 'bottom';
}

const HolographicPanel: React.FC<HolographicPanelProps> = ({ 
  header, 
  content, 
  className = '', 
  position 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left':
        return 'top-[5%] left-[5%] w-[300px] h-[150px] holo-panel-top-left';
      case 'top-right':
        return 'top-[5%] right-[5%] w-[280px] h-[120px] holo-panel-top-right';
      case 'left':
        return 'top-[30%] left-[2%] w-[200px] h-[250px] holo-panel-left transform -rotate-y-15';
      case 'right':
        return 'top-[30%] right-[2%] w-[200px] h-[250px] holo-panel-right transform rotate-y-15';
      case 'bottom':
        return 'bottom-[5%] left-1/2 transform -translate-x-1/2 w-[400px] h-[100px] holo-panel-bottom';
      default:
        return '';
    }
  };

  return (
    <div 
      className={`
        absolute backdrop-blur-md transition-all duration-300 preserve-3d
        ${getPositionClasses()}
        ${className}
        ${isHovered 
          ? 'border-holographic-panelHover shadow-[0_0_30px_rgba(0,255,255,0.4)] translate-z-10' 
          : 'border-holographic-panelBorder'
        }
      `}
      style={{
        background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.1) 0%, rgba(0, 150, 255, 0.05) 50%, transparent 100%)',
        border: '1px solid'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Panel Glow Effect */}
      <div 
        className="absolute -top-0.5 -left-0.5 -right-0.5 -bottom-0.5 -z-10 animate-panel-glow"
        style={{
          background: 'linear-gradient(45deg, transparent, rgba(0, 255, 255, 0.1), transparent)',
          clipPath: 'polygon(0 0, 100% 0, 95% 100%, 5% 100%)'
        }}
      />

      {/* Panel Header */}
      <div 
        className="px-4 py-2 text-xs uppercase tracking-widest border-b text-holographic-cyan"
        style={{
          borderBottomColor: 'rgba(0, 255, 255, 0.2)',
          background: 'rgba(0, 255, 255, 0.05)'
        }}
      >
        {header}
      </div>

      {/* Panel Content */}
      <div className="p-4 text-xs leading-relaxed text-holographic-cyan">
        {content}
      </div>
    </div>
  );
};

export default HolographicPanel;