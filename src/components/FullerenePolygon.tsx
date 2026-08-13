import React, { useState } from 'react';
import { Polygon } from '../types/geometry';

interface FullerenePolygonProps {
  polygon: Polygon;
  vertices2D: Array<{ x: number; y: number }>;
  onPolygonClick: (polygonId: number, type: 'pentagon' | 'hexagon') => void;
  fillColor: string;
  hoverFillColor: string;
  strokeColor: string;
  imageSrc?: string;
}

const FullerenePolygon: React.FC<FullerenePolygonProps> = ({
  polygon,
  vertices2D,
  onPolygonClick,
  fillColor,
  hoverFillColor,
  strokeColor
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const isPentagon = polygon.type === 'pentagon';

  if (!polygon.isVisible || vertices2D.length === 0) return null;

  // Create SVG path from vertices
  const pathData = vertices2D.reduce((path, vertex, index) => {
    const command = index === 0 ? 'M' : 'L';
    return `${path} ${command} ${vertex.x} ${vertex.y}`;
  }, '') + ' Z';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPolygonClick(polygon.id, polygon.type);
  };

  return (
    <g
      className="cursor-pointer transition-all duration-300 ease-in-out"
      style={{
        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
        transformOrigin: `${polygon.center2D.x}px ${polygon.center2D.y}px`,
      }}
      onMouseEnter={() => {
        setIsHovered(true);
        setShowTooltip(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowTooltip(false);
      }}
      onClick={handleClick}
    >
      {/* Glow effect for hover */}
      {isHovered && (
        <path
          d={pathData}
          fill="none"
          stroke={hoverFillColor}
          strokeWidth="3"
          opacity="0.4"
          className="transition-opacity duration-300"
        />
      )}

      {/* Image background for hexagons with images */}
      {polygon.imageSrc && (
        <foreignObject
          x={polygon.center2D.x - 40}
          y={polygon.center2D.y - 40}
          width="80"
          height="80"
          className="pointer-events-none"
        >
          <div className="w-full h-full rounded-lg overflow-hidden">
            <img
              src={polygon.imageSrc}
              alt={`Portfolio ${polygon.id + 1}`}
              className="w-full h-full object-cover"
              style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}
            />
          </div>
        </foreignObject>
      )}

      {/* Main polygon */}
      <path
        d={pathData}
        fill={polygon.imageSrc ? 'transparent' : (isHovered ? hoverFillColor : fillColor)}
        stroke={strokeColor}
        strokeWidth="2"
        opacity={polygon.depth < 0 ? 0.6 : 0.9}
        filter={isHovered ? 'drop-shadow(0 0 8px rgba(45, 212, 191, 0.3))' : undefined}
      />

      {/* Face ID label */}
      <text
        x={polygon.center2D.x}
        y={polygon.center2D.y}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-neutral-100 text-xs font-semibold pointer-events-none select-none drop-shadow-lg"
      >
        {polygon.type === 'pentagon' ? 'P' : 'H'}{polygon.id + 1}
      </text>

      {/* Tooltip */}
      {showTooltip && (
        <foreignObject
          x={polygon.center2D.x + 30}
          y={polygon.center2D.y - 15}
          width="120"
          height="30"
          className="pointer-events-none"
        >
          <div className="bg-neutral-800/90 backdrop-blur-sm text-neutral-200 px-3 py-2 rounded-lg text-xs font-medium border border-neutral-700/50">
            {isPentagon ? 'Pentagon Portfolio' : 'Upload Image'}
          </div>
        </foreignObject>
      )}
    </g>
  );
};

export default FullerenePolygon;