import React from 'react';
import { Bond } from '../types/geometry';

interface BondLineProps {
  bond: Bond;
}

const BondLine: React.FC<BondLineProps> = ({ bond }) => {
  if (!bond.isVisible) return null;

  const opacity = bond.depth < 0 ? 0.2 : 0.5;
  const strokeWidth = bond.depth < 0 ? 2 : 3;

  return (
    <line
      x1={bond.start2D.x}
      y1={bond.start2D.y}
      x2={bond.end2D.x}
      y2={bond.end2D.y}
      stroke="#525252"
      strokeWidth={strokeWidth}
      opacity={opacity}
      className="transition-opacity duration-300"
    />
  );
};

export default BondLine;