import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Point3D, Point2D, Polygon, Bond, RotationState, MouseState } from '../types/geometry';
import {
  generateFullereneVertices,
  createFullerenePolygons,
  generateBonds,
  rotatePoint3D,
  project3DTo2D,
  calculatePolygonCenter
} from '../utils/fullereneGeometry';
import FullerenePolygon from './FullerenePolygon';
import BondLine from './BondLine';

// Color constants
const PENTAGON_BUTTON_COLOR = '#0d9488';
const PENTAGON_HOVER_COLOR = '#14b8a6';
const HEXAGON_IMAGE_COLOR = '#0284c7';
const HEXAGON_FILL_COLOR = '#0369a1';
const HEXAGON_HOVER_COLOR = '#0ea5e9';
const DEFAULT_PENTAGON_COLOR = '#404040';
const DEFAULT_PENTAGON_HOVER = '#525252';
const DEFAULT_HEXAGON_COLOR = '#262626';
const DEFAULT_HEXAGON_HOVER = '#404040';
const PENTAGON_STROKE_COLOR = '#2dd4bf';
const HEXAGON_STROKE_COLOR = '#38bdf8';

// Define special polygon IDs (8 symmetrically chosen pentagons)
const SPECIAL_PENTAGON_IDS = [0, 2, 4, 6, 8, 10, 1, 3];

// Define image hexagon IDs (first 12 hexagons for images)
const IMAGE_HEXAGON_IDS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

// Define colored hexagon IDs (remaining hexagons)
const COLORED_HEXAGON_IDS = [24, 25, 26, 27, 28, 29, 30, 31];

// Sample images for hexagons
const HEXAGON_IMAGES = [
  'https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/230544/pexels-photo-230544.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/4386431/pexels-photo-4386431.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181298/pexels-photo-1181298.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181316/pexels-photo-1181316.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181345/pexels-photo-1181345.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181354/pexels-photo-1181354.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1181396/pexels-photo-1181396.jpeg?auto=compress&cs=tinysrgb&w=400'
];

interface FullereneMoleculeProps {
  onPolygonClick: (polygonId: number, type: 'pentagon') => void;
}

const FullereneMolecule: React.FC<FullereneMoleculeProps> = ({ onPolygonClick }) => {
  const [rotation, setRotation] = useState<RotationState>({ x: Math.PI / 8, y: Math.PI / 8 });
  const [mouse, setMouse] = useState<MouseState>({ isDragging: false, lastX: 0, lastY: 0 });
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });
  const [uploadedHexagonImages, setUploadedHexagonImages] = useState<Record<number, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedHexagonId, setSelectedHexagonId] = useState<number | null>(null);

  // Generate static geometry data
  const vertices3D = useMemo(() => generateFullereneVertices(), []);
  const polygons = useMemo(() => createFullerenePolygons(vertices3D), [vertices3D]);
  const bonds = useMemo(() => generateBonds(), []);

  // Handle container resize
  useEffect(() => {
    const updateSize = () => {
      const container = document.getElementById('fullerene-container');
      if (container) {
        setContainerSize({
          width: container.offsetWidth,
          height: container.offsetHeight
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Auto-rotation animation loop
  useEffect(() => {
    let animationId: number;

    const animate = () => {
      if (isAutoRotating) {
        setRotation(prev => ({
          ...prev,
          y: prev.y + 0.005 // Slow rotation speed
        }));
      }
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isAutoRotating]);

  // Subtle cursor-following rotation
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!mouse.isDragging && !isAutoRotating) {
        const container = document.getElementById('fullerene-container');
        if (container) {
          const rect = container.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const deltaX = (e.clientX - centerX) / rect.width;
          const deltaY = (e.clientY - centerY) / rect.height;
          
          setRotation(prev => ({
            x: prev.x + (deltaY - prev.x) * 0.02,
            y: prev.y + (deltaX - prev.y) * 0.02
          }));
        }
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [mouse.isDragging, isAutoRotating]);

  // Mouse drag handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsAutoRotating(false);
    setMouse({
      isDragging: true,
      lastX: e.clientX,
      lastY: e.clientY
    });
  }, []);

  const handleMouseUp = useCallback(() => {
    setMouse(prev => ({ ...prev, isDragging: false }));
    // Resume auto-rotation after a short delay
    setTimeout(() => setIsAutoRotating(true), 1000);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (mouse.isDragging) {
      const deltaX = e.clientX - mouse.lastX;
      const deltaY = e.clientY - mouse.lastY;
      
      setRotation(prev => ({
        x: prev.x + deltaY * 0.01,
        y: prev.y + deltaX * 0.01
      }));
      
      setMouse(prev => ({
        ...prev,
        lastX: e.clientX,
        lastY: e.clientY
      }));
    }
  }, [mouse.isDragging, mouse.lastX, mouse.lastY]);

  // Handle polygon click
  const handleInternalPolygonClick = useCallback((polygonId: number, type: 'pentagon' | 'hexagon') => {
    if (type === 'pentagon') {
      onPolygonClick(polygonId, type);
    } else if (type === 'hexagon') {
      setSelectedHexagonId(polygonId);
      fileInputRef.current?.click();
    }
  }, [onPolygonClick]);

  // Handle file selection for hexagons
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && selectedHexagonId !== null) {
      const imageUrl = URL.createObjectURL(file);
      setUploadedHexagonImages(prev => ({
        ...prev,
        [selectedHexagonId]: imageUrl
      }));
    }
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
    setSelectedHexagonId(null);
  }, [selectedHexagonId]);

  // Calculate transformed geometry
  const { transformedVertices, transformedPolygons, transformedBonds } = useMemo(() => {
    const centerX = containerSize.width / 2;
    const centerY = containerSize.height / 2;

    // Transform vertices
    const rotatedVertices: Point3D[] = vertices3D.map(vertex => 
      rotatePoint3D(vertex, rotation.x, rotation.y)
    );

    const vertices2D: Point2D[] = rotatedVertices.map(vertex => 
      project3DTo2D(vertex, centerX, centerY, 1000)
    );

    // Debug logging
    console.log('Container Size:', containerSize);
    console.log('Projected 2D Vertices (first 5):', vertices2D.slice(0, 5));
    console.log('Rotated 3D Vertices (first 5):', rotatedVertices.slice(0, 5));

    // Transform polygons
    const updatedPolygons: Polygon[] = polygons.map(polygon => {
      const polygonVertices = polygon.vertices.map(index => rotatedVertices[index]);
      const center3D = calculatePolygonCenter(polygonVertices);
      const center2D = project3DTo2D(center3D, centerX, centerY, 1000);
      
      return {
        ...polygon,
        center3D,
        center2D,
        depth: center3D.z,
        isVisible: true // Temporarily show all polygons
      };
    });

    // Transform bonds
    const updatedBonds: Bond[] = bonds.map(bond => {
      if (bond.from < vertices2D.length && bond.to < vertices2D.length) {
        const startDepth = rotatedVertices[bond.from]?.z || 0;
        const endDepth = rotatedVertices[bond.to]?.z || 0;
        const avgDepth = (startDepth + endDepth) / 2;
        
        return {
          ...bond,
          start2D: vertices2D[bond.from],
          end2D: vertices2D[bond.to],
          depth: avgDepth,
          isVisible: true // Temporarily show all bonds
        };
      }
      return { ...bond, isVisible: false };
    });

    return {
      transformedVertices: vertices2D,
      transformedPolygons: updatedPolygons,
      transformedBonds: updatedBonds
    };
  }, [vertices3D, polygons, bonds, rotation, containerSize]);

  // Sort polygons by depth for proper rendering order
  const sortedPolygons = useMemo(() => {
    return [...transformedPolygons].sort((a, b) => a.depth - b.depth);
  }, [transformedPolygons]);

  // Helper function to get polygon styling
  const getPolygonStyling = useCallback((polygon: Polygon) => {
    const isPentagon = polygon.type === 'pentagon';
    
    if (isPentagon) {
      if (SPECIAL_PENTAGON_IDS.includes(polygon.id)) {
        return {
          fillColor: PENTAGON_BUTTON_COLOR,
          hoverFillColor: PENTAGON_HOVER_COLOR,
          strokeColor: PENTAGON_STROKE_COLOR,
          imageSrc: undefined
        };
      } else {
        return {
          fillColor: DEFAULT_PENTAGON_COLOR,
          hoverFillColor: DEFAULT_PENTAGON_HOVER,
          strokeColor: PENTAGON_STROKE_COLOR,
          imageSrc: undefined
        };
      }
    } else {
      // Hexagon
      // First check if user has uploaded an image for this hexagon
      if (uploadedHexagonImages[polygon.id]) {
        return {
          fillColor: HEXAGON_IMAGE_COLOR,
          hoverFillColor: HEXAGON_HOVER_COLOR,
          strokeColor: HEXAGON_STROKE_COLOR,
          imageSrc: uploadedHexagonImages[polygon.id]
        };
      }
      // Then check if it's in the predefined image hexagons
      if (IMAGE_HEXAGON_IDS.includes(polygon.id)) {
        const imageIndex = IMAGE_HEXAGON_IDS.indexOf(polygon.id);
        return {
          fillColor: HEXAGON_IMAGE_COLOR,
          hoverFillColor: HEXAGON_HOVER_COLOR,
          strokeColor: HEXAGON_STROKE_COLOR,
          imageSrc: HEXAGON_IMAGES[imageIndex] || HEXAGON_IMAGES[0]
        };
      } else if (COLORED_HEXAGON_IDS.includes(polygon.id)) {
        return {
          fillColor: HEXAGON_FILL_COLOR,
          hoverFillColor: HEXAGON_HOVER_COLOR,
          strokeColor: HEXAGON_STROKE_COLOR,
          imageSrc: undefined
        };
      } else {
        return {
          fillColor: DEFAULT_HEXAGON_COLOR,
          hoverFillColor: DEFAULT_HEXAGON_HOVER,
          strokeColor: HEXAGON_STROKE_COLOR,
          imageSrc: undefined
        };
      }
    }
  }, [uploadedHexagonImages]);

  return (
    <div 
      id="fullerene-container"
      className="w-full h-full relative cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        handleMouseUp();
        setIsAutoRotating(true);
      }}
    >
      <svg
        width={containerSize.width}
        height={containerSize.height}
        style={{ filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.1))' }}
      >
        {/* Render bonds first (behind polygons) */}
        <g className="bonds-layer">
          {transformedBonds.map((bond, index) => (
            <BondLine key={`bond-${index}`} bond={bond} />
          ))}
        </g>

        {/* Render polygons sorted by depth */}
        <g className="polygons-layer">
          {sortedPolygons.map(polygon => {
            const vertices2D = polygon.vertices
              .map(vertexIndex => transformedVertices[vertexIndex])
              .filter(vertex => vertex !== undefined);

            const styling = getPolygonStyling(polygon);

            return (
              <FullerenePolygon
                key={`polygon-${polygon.id}`}
                polygon={polygon}
                vertices2D={vertices2D}
                onPolygonClick={handleInternalPolygonClick}
                fillColor={styling.fillColor}
                hoverFillColor={styling.hoverFillColor}
                strokeColor={styling.strokeColor}
                imageSrc={styling.imageSrc}
              />
            );
          })}
        </g>

        {/* Central glow effect */}
        <defs>
          <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.1)" />
            <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
          </radialGradient>
        </defs>
        <circle
          cx={containerSize.width / 2}
          cy={containerSize.height / 2}
          r="150"
          fill="url(#centerGlow)"
          className="animate-pulse"
        />
      </svg>

      {/* Hidden file input for hexagon image uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* Rotation indicator */}
      <div className="absolute bottom-4 left-4 bg-neutral-800/80 backdrop-blur-sm text-neutral-200 px-4 py-3 rounded-xl text-sm font-mono border border-neutral-700/50">
        <div>X: {Math.round(rotation.x * 180 / Math.PI)}°</div>
        <div>Y: {Math.round(rotation.y * 180 / Math.PI)}°</div>
      </div>
    </div>
  );
};

export default FullereneMolecule;