import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  generateFullereneVertices,
  createFullerenePolygons,
  generateBonds
} from '../utils/fullereneGeometry';

interface WebGLFullereneMoleculeProps {
  onPolygonClick: (polygonId: number, type: 'pentagon' | 'hexagon') => void;
}

const WebGLFullereneMolecule: React.FC<WebGLFullereneMoleculeProps> = ({ onPolygonClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const fullereneGroupRef = useRef<THREE.Group | null>(null);
  const polygonMeshesRef = useRef<THREE.Mesh[]>([]);
  const projectorGroupRef = useRef<THREE.Group | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const animationIdRef = useRef<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [selectedPolygon, setSelectedPolygon] = useState<THREE.Mesh | null>(null);
  const [fps, setFps] = useState(60);

  // Mouse interaction state
  const [isDragging, setIsDragging] = useState(false);
  const [previousMousePosition, setPreviousMousePosition] = useState({ x: 0, y: 0 });

  // Holographic Projector Functions
  const createHolographicProjector = useCallback(() => {
    const projectorGroup = new THREE.Group();
    
    // === BOTTOM PROJECTOR BASE ===
    
    // Main base platform
    const baseGeometry = new THREE.CylinderGeometry(2.5, 2.8, 0.3, 32);
    const baseMaterial = new THREE.MeshPhongMaterial({
      color: 0x1a1a2e,           // Dark blue-gray
      emissive: 0x0f3460,        // Subtle blue glow
      shininess: 100,
      transparent: true,
      opacity: 0.9
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = -2.5;  // Position below molecule
    projectorGroup.add(base);
    
    // Holographic emitter rings (concentric rings on base)
    for (let i = 0; i < 3; i++) {
      const ringRadius = 1.8 - (i * 0.3);  // Decreasing radius
      const ringGeometry = new THREE.TorusGeometry(ringRadius, 0.05, 8, 32);
      const ringMaterial = new THREE.MeshPhongMaterial({
        color: 0x00ffff,          // Bright cyan
        emissive: 0x004466,       // Cyan glow
        transparent: true,
        opacity: 0.8
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.y = -2.3 + (i * 0.1);  // Stack rings slightly
      ring.rotation.x = Math.PI / 2;        // Lay flat
      projectorGroup.add(ring);
    }
    
    // Central projector column
    const columnGeometry = new THREE.CylinderGeometry(0.2, 0.3, 1.5, 16);
    const columnMaterial = new THREE.MeshPhongMaterial({
      color: 0x2a2a4e,          // Medium blue-gray
      emissive: 0x1a4f72,       // Blue glow
      shininess: 100
    });
    const column = new THREE.Mesh(columnGeometry, columnMaterial);
    column.position.y = -1.5;  // Connect base to center
    projectorGroup.add(column);
    
    // === HOLOGRAPHIC PROJECTION BEAMS ===
    
    // Bottom projection beam (base to molecule)
    const beamGeometry = new THREE.ConeGeometry(0.1, 2.3, 8, 1, true);
    const beamMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.2,             // More visible projection beam
      side: THREE.DoubleSide    // Visible from inside and outside
    });
    const beam = new THREE.Mesh(beamGeometry, beamMaterial);
    beam.position.y = -0.5;      // Adjust beam position for new molecule height
    beam.rotation.x = Math.PI;   // Point upward
    projectorGroup.add(beam);
    
    return projectorGroup;
  }, []);

  const createEnergyParticles = useCallback((projectorGroup: THREE.Group) => {
    const particleCount = 50;
    const particleGeometry = new THREE.SphereGeometry(0.02, 4, 4);
    const particleMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.8
    });
    
    for (let i = 0; i < particleCount; i++) {
      const particle = new THREE.Mesh(particleGeometry, particleMaterial.clone());
      
      // Random spherical distribution around molecule
      const radius = 1.5 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;      // Horizontal angle
      const phi = Math.random() * Math.PI;            // Vertical angle
      
      particle.position.x = radius * Math.sin(phi) * Math.cos(theta);
      particle.position.y = (Math.random() - 0.5) * 3;
      particle.position.z = radius * Math.sin(phi) * Math.sin(theta);
      
      // Store animation data
      particle.userData = {
        originalY: particle.position.y,
        speed: 0.5 + Math.random() * 1.5,      // Random animation speed
        amplitude: 0.3 + Math.random() * 0.7   // Random float distance
      };
      
      projectorGroup.add(particle);
    }
  }, []);

  const animateProjector = useCallback((projectorGroup: THREE.Group | null) => {
    if (!projectorGroup) return;
    
    projectorGroup.children.forEach(child => {
      // Animate energy particles
      if (child.userData && child.userData.speed) {
        child.position.y = child.userData.originalY + 
          Math.sin(Date.now() * 0.001 * child.userData.speed) * child.userData.amplitude;
        if (child.material instanceof THREE.MeshBasicMaterial) {
          child.material.opacity = 0.4 + Math.sin(Date.now() * 0.002) * 0.4;
        }
      }
      
      // Animate holographic rings
      if (child.geometry && child.geometry.type === 'TorusGeometry') {
        child.rotation.z += 0.01;  // Slow rotation
        // Pulsing color effect
        if (child.material instanceof THREE.MeshPhongMaterial) {
          child.material.emissive.setHSL(0.5, 1, 0.3 + Math.sin(Date.now() * 0.003) * 0.2);
        }
      }
      
    });
  }, []);

  const initThreeJS = useCallback(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.offsetWidth / containerRef.current.offsetHeight,
      0.1,
      1000
    );
    camera.position.set(0, 4.5, 15);
    camera.lookAt(0, 4.5, 0);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(containerRef.current.offsetWidth, containerRef.current.offsetHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting setup for holographic effect
    const ambientLight = new THREE.AmbientLight(0x004466, 0.3);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x00ffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0x0088ff, 0.6, 100);
    pointLight1.position.set(-10, 0, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x00ff88, 0.4, 100);
    pointLight2.position.set(10, -10, -10);
    scene.add(pointLight2);

    // Create holographic background
    createHolographicBackground(scene);

    // Create holographic projector
    const projectorGroup = createHolographicProjector();
    createEnergyParticles(projectorGroup);
    projectorGroup.position.y = 2.15;  // Position on top of grid
    projectorGroup.position.z = 1.0;   // Slightly in front of molecule
    scene.add(projectorGroup);
    projectorGroupRef.current = projectorGroup;

    // Create Fullerene using accurate data
    createFullerene(scene);

    setIsLoading(false);
  }, []);

  const createHolographicBackground = (scene: THREE.Scene) => {
    // Grid plane
    const gridHelper = new THREE.GridHelper(40, 40, 0x004466, 0x002233);
    gridHelper.position.y = -0.5;
    scene.add(gridHelper);

    // Particle system for ambiance
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 50;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.02,
      color: 0x00ffff,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);
  };

  const createFullerene = (scene: THREE.Scene) => {
    const fullereneGroup = new THREE.Group();
    fullereneGroup.position.y = 5.5; // Position molecule higher above projector for hovering effect
    fullereneGroupRef.current = fullereneGroup;

    // Get accurate C60 data
    const vertices3D = generateFullereneVertices(1.5); // Scale for better viewing from distance
    const polygons = createFullerenePolygons(vertices3D);
    const bonds = generateBonds();

    // Create vertices (carbon atoms)
    const vertexGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const vertexMaterial = new THREE.MeshPhongMaterial({
      color: 0x00ff88,
      emissive: 0x002200,
      shininess: 100,
      transparent: true,
      opacity: 0.9
    });

    vertices3D.forEach((vertex, index) => {
      const sphere = new THREE.Mesh(vertexGeometry, vertexMaterial.clone());
      sphere.position.set(vertex.x, vertex.y, vertex.z);
      sphere.userData = { type: 'vertex', index: index };
      fullereneGroup.add(sphere);
    });

    // Create bonds
    const bondMaterial = new THREE.LineBasicMaterial({
      color: 0x00aaff,
      transparent: true,
      opacity: 0.7
    });

    bonds.forEach((bond, index) => {
      if (bond.from < vertices3D.length && bond.to < vertices3D.length) {
        const geometry = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(vertices3D[bond.from].x, vertices3D[bond.from].y, vertices3D[bond.from].z),
          new THREE.Vector3(vertices3D[bond.to].x, vertices3D[bond.to].y, vertices3D[bond.to].z)
        ]);
        const line = new THREE.Line(geometry, bondMaterial);
        line.userData = { type: 'bond', index: index };
        fullereneGroup.add(line);
      }
    });

    // Create polygon faces
    const polygonMeshes: THREE.Mesh[] = [];
    
    polygons.forEach((polygon, index) => {
      if (polygon.vertices.length >= 3) {
        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const indices = [];

        // Get vertex positions
        polygon.vertices.forEach((vertexIndex) => {
          if (vertexIndex < vertices3D.length) {
            const vertex = vertices3D[vertexIndex];
            vertices.push(vertex.x, vertex.y, vertex.z);
          }
        });

        // Create triangulation
        for (let i = 1; i < polygon.vertices.length - 1; i++) {
          indices.push(0, i, i + 1);
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();

        // Different materials for pentagons and hexagons
        const isPentagon = polygon.type === 'pentagon';
        const material = new THREE.MeshPhongMaterial({
          color: isPentagon ? 0x0d9488 : 0x0284c7,
          transparent: true,
          opacity: 0.3,
          side: THREE.DoubleSide,
          emissive: isPentagon ? 0x00aa66 : 0x004466,
          shininess: 100
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.userData = {
          type: 'polygon',
          shape: polygon.type,
          index: index,
          polygonId: polygon.id,
          vertices: polygon.vertices
        };

        polygonMeshes.push(mesh);
        fullereneGroup.add(mesh);
      }
    });

    polygonMeshesRef.current = polygonMeshes;
    scene.add(fullereneGroup);
  };

  const handleMouseDown = useCallback((event: MouseEvent) => {
    if (!containerRef.current || !cameraRef.current) return;

    setIsDragging(true);
    setPreviousMousePosition({ x: event.clientX, y: event.clientY });

    // Pause auto-rotation when user starts manual interaction
    if (autoRotate) {
      setAutoRotate(false);
    }

    // Raycasting for polygon selection
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
    const intersects = raycasterRef.current.intersectObjects(polygonMeshesRef.current);

    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      selectPolygon(mesh);
      
      // Call the parent callback
      if (mesh.userData.shape === 'pentagon') {
        onPolygonClick(mesh.userData.polygonId, mesh.userData.shape);
      }
    }
  }, [onPolygonClick, autoRotate]);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!isDragging || !fullereneGroupRef.current) return;

    const deltaMove = {
      x: event.clientX - previousMousePosition.x,
      y: event.clientY - previousMousePosition.y
    };

    fullereneGroupRef.current.rotation.y += deltaMove.x * 0.01;
    fullereneGroupRef.current.rotation.x += deltaMove.y * 0.01;

    setPreviousMousePosition({ x: event.clientX, y: event.clientY });
  }, [isDragging, previousMousePosition]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const selectPolygon = (mesh: THREE.Mesh) => {
    // Reset previous selection
    if (selectedPolygon && selectedPolygon.material instanceof THREE.MeshPhongMaterial) {
      selectedPolygon.material.emissive.setHex(
        selectedPolygon.userData.shape === 'pentagon' ? 0x00aa66 : 0x004466
      );
      selectedPolygon.material.opacity = 0.3;
    }

    // Highlight new selection
    setSelectedPolygon(mesh);
    if (mesh.material instanceof THREE.MeshPhongMaterial) {
      mesh.material.emissive.setHex(0x00aaff);
      mesh.material.opacity = 0.6;
    }
  };

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate(prev => !prev);
  }, []);

  const toggleWireframe = useCallback(() => {
    setWireframeMode(prev => {
      const newMode = !prev;
      polygonMeshesRef.current.forEach(mesh => {
        if (mesh.material instanceof THREE.MeshPhongMaterial) {
          mesh.material.wireframe = newMode;
        }
      });
      return newMode;
    });
  }, []);

  const resetView = useCallback(() => {
    if (!cameraRef.current || !fullereneGroupRef.current) return;

    cameraRef.current.position.set(0, 4.5, 15);
    cameraRef.current.lookAt(0, 4.5, 0);
    fullereneGroupRef.current.rotation.set(0, 0, 0);

    if (selectedPolygon && selectedPolygon.material instanceof THREE.MeshPhongMaterial) {
      selectedPolygon.material.emissive.setHex(
        selectedPolygon.userData.shape === 'pentagon' ? 0x00aa66 : 0x004466
      );
      selectedPolygon.material.opacity = 0.3;
      setSelectedPolygon(null);
    }
  }, [selectedPolygon]);

  const animate = useCallback(() => {
    if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return;

    // Auto rotation
    if (autoRotate && fullereneGroupRef.current) {
      fullereneGroupRef.current.rotation.y += 0.005;
    }

    // Animate projector
    animateProjector(projectorGroupRef.current);

    // Update FPS counter
    const now = performance.now();
    const newFps = Math.round(1000 / (now % 1000));
    setFps(Math.min(newFps, 60));

    rendererRef.current.render(sceneRef.current, cameraRef.current);
    animationIdRef.current = requestAnimationFrame(animate);
  }, [autoRotate]);

  const handleResize = useCallback(() => {
    if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;

    const width = containerRef.current.offsetWidth;
    const height = containerRef.current.offsetHeight;

    cameraRef.current.aspect = width / height;
    cameraRef.current.updateProjectionMatrix();
    rendererRef.current.setSize(width, height);
  }, []);

  // Initialize Three.js
  useEffect(() => {
    initThreeJS();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, [initThreeJS, createHolographicProjector, createEnergyParticles]);

  // Start animation loop
  useEffect(() => {
    if (!isLoading) {
      animate();
    }

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isLoading, animate, animateProjector]);

  // Event listeners
  useEffect(() => {
    const canvas = rendererRef.current?.domElement;
    if (!canvas) return;

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('resize', handleResize);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('resize', handleResize);
    };
  }, [handleMouseDown, handleMouseMove, handleMouseUp, handleResize]);

  return (
    <div className="relative w-full h-full">
      {/* WebGL Container */}
      <div
        ref={containerRef}
        className="w-full h-full"
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      />

      {/* Loading Screen */}
      {isLoading && (
        <div className="absolute inset-0 bg-black flex flex-col justify-center items-center text-holographic-cyan z-50">
          <div className="text-xl mb-5 uppercase tracking-widest">
            Initializing Holographic Interface
          </div>
          <div className="w-80 h-0.5 bg-holographic-cyan/30 relative overflow-hidden">
            <div 
              className="h-full bg-holographic-cyan animate-pulse"
              style={{
                boxShadow: '0 0 10px #00ffff',
                animation: 'loadingProgress 3s ease-in-out'
              }}
            />
          </div>
        </div>
      )}

      {/* Controls Overlay */}
      <div className="absolute top-4 right-4 bg-holographic-panelBg backdrop-blur-md border border-holographic-panelBorder p-4 rounded-lg text-holographic-cyan">
        <div className="text-xs uppercase tracking-widest text-holographic-cyan mb-3">Controls</div>
        <div className="space-y-2">
          <button
            onClick={toggleAutoRotate}
            className={`block w-full px-3 py-2 text-xs uppercase tracking-wide border border-holographic-cyan/50 text-holographic-cyan transition-all duration-300 ${
              autoRotate ? 'bg-holographic-panelBg shadow-[0_0_15px_rgba(0,255,255,0.5)]' : 'hover:bg-holographic-panelBg'
            }`}
          >
            Auto Rotate
          </button>
          <button
            onClick={toggleWireframe}
            className={`block w-full px-3 py-2 text-xs uppercase tracking-wide border border-holographic-cyan/50 text-holographic-cyan transition-all duration-300 ${
              wireframeMode ? 'bg-holographic-panelBg shadow-[0_0_15px_rgba(0,255,255,0.5)]' : 'hover:bg-holographic-panelBg'
            }`}
          >
            Wireframe
          </button>
          <button
            onClick={resetView}
            className="block w-full px-3 py-2 text-xs uppercase tracking-wide border border-holographic-cyan/50 text-holographic-cyan hover:bg-holographic-panelBg transition-all duration-300"
          >
            Reset View
          </button>
        </div>
      </div>

      {/* FPS Counter */}
      <div className="absolute top-4 left-4 text-xs font-mono" style={{ color: '#00ff88' }}>
        FPS: {fps}
      </div>

      {/* Selected Polygon Info */}
      {selectedPolygon && (
        <div className="absolute bottom-4 right-4 bg-holographic-panelBg backdrop-blur-md border border-holographic-panelBorder p-4 rounded-lg text-holographic-cyan">
          <div className="text-xs uppercase tracking-widest text-holographic-cyan mb-2">Selected Polygon</div>
          <div className="text-xs">
            Shape: <span style={{ color: '#00ff88' }}>{selectedPolygon.userData.shape}</span><br/>
            Index: <span style={{ color: '#00ff88' }}>{selectedPolygon.userData.index}</span><br/>
            Vertices: <span style={{ color: '#00ff88' }}>{selectedPolygon.userData.vertices.length}</span><br/>
            Material: Holographic Polymer
          </div>
        </div>
      )}
    </div>
  );
};

export default WebGLFullereneMolecule;