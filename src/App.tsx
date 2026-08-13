import React, { useState } from 'react';
import WebGLFullereneMolecule from './components/WebGLFullereneMolecule';
import PortfolioModal from './components/PortfolioModal';
import HolographicBackground from './components/HolographicBackground';
import HolographicPanel from './components/HolographicPanel';
import HolographicHUD from './components/HolographicHUD';
import HolographicButton from './components/HolographicButton';
import DataStream from './components/DataStream';

function App() {
  const [selectedPolygon, setSelectedPolygon] = useState<{ id: number; type: 'pentagon' | 'hexagon' } | null>(null);

  const handlePolygonClick = (polygonId: number, type: 'pentagon' | 'hexagon') => {
    setSelectedPolygon({ id: polygonId, type });
  };

  const closeModal = () => {
    setSelectedPolygon(null);
  };

  return (
    <div 
      className="w-screen h-screen overflow-hidden font-mono text-holographic-cyan relative"
      style={{
        background: 'radial-gradient(ellipse at center, #0a0a0f 0%, #000 70%)',
        perspective: '1000px'
      }}
    >
      {/* Holographic Background Effects */}
      <HolographicBackground />

      {/* WebGL Fullerene Display */}
      <div className="absolute inset-0 z-30">
        <WebGLFullereneMolecule onPolygonClick={handlePolygonClick} />
      </div>

      {/* Holographic Panels */}
      <HolographicPanel
        position="top-left"
        header="System Status"
        content={
          <DataStream 
            initialData={[
              'Holographic Engine: ONLINE',
              'Render Pipeline: WebGL 2.0',
              'Memory Usage: 342MB',
              'Status: OPERATIONAL'
            ]}
          />
        }
      />

      <HolographicPanel
        position="top-right"
        header="Navigation"
        content={
          <div>
            <div className="text-xs text-holographic-cyan/90">
              Mouse: Rotate Molecule<br/>
              Wheel: Zoom In/Out<br/>
              Click: Select Polygon
            </div>
          </div>
        }
      />

      <HolographicPanel
        position="left"
        header="Data Stream"
        content={
          <DataStream 
            initialData={[
              '[14:32:18] Initializing...',
              '[14:32:19] Connecting...',
              '[14:32:20] Online',
              '[14:32:21] Scanning...',
              '[14:32:22] Ready'
            ]}
          />
        }
      />

      <HolographicPanel
        position="right"
        header="Controls"
        content={
          <div>
            <div className="text-xs text-holographic-cyan/90">
              Use controls panel<br/>
              on the right side<br/>
              for interaction
            </div>
          </div>
        }
      />

      <HolographicPanel
        position="bottom"
        header="Molecular Data"
        content={
          <div className="text-xs text-holographic-cyan/90">
            Formula: <span className="text-holographic-green">C₆₀</span> | 
            Bond Length: <span className="text-holographic-green">1.44 Å</span> | 
            Vertices: <span className="text-holographic-green">60</span> | 
            Faces: <span className="text-holographic-green">32</span>
          </div>
        }
      />

      {/* HUD Elements */}
      <HolographicHUD />

      {/* Portfolio Modal */}
      <PortfolioModal
        isOpen={selectedPolygon?.type === 'pentagon'}
        onClose={closeModal}
        polygonId={selectedPolygon?.id || 0}
        polygonType={selectedPolygon?.type}
      />
    </div>
  );
}

export default App;