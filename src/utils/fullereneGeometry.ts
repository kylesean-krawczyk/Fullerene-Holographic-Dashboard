console.log('--- fullereneGeometry.ts module loaded ---');
import { Point3D, Point2D, Polygon, Bond } from '../types/geometry';
import fullereneData from '../data/Fullerene C60 coordinates.json';
console.log('fullereneData imported:', fullereneData ? 'success' : 'failure', fullereneData);

// Extract C60 data directly from PubChem JSON
function extractC60DataFromJson() {
  console.log('Attempting to extract C60 data from JSON.');
  console.log('fullereneData:', fullereneData); // Log the entire imported JSON data

  try {
    const compound = fullereneData.PC_Compound;
    console.log('Compound data:', compound); // Log the compound object

    const conformer = compound.coords[0].conformers[0];
    console.log('Conformer data:', conformer); // Log the conformer object

    const bonds = compound.bonds;
    console.log('Bonds data:', bonds); // Log the bonds object
    
    // Extract 3D coordinates with scaling
    const scale = 1; // Scale factor for visibility
    const vertices: Point3D[] = [];
    
    // Handle missing z coordinates
    const zCoordinates = conformer.z || new Array(conformer.x.length).fill(0);
    
    for (let i = 0; i < conformer.x.length; i++) {
      vertices.push({
        x: conformer.x[i] * scale,
        y: conformer.y[i] * scale,
        z: zCoordinates[i] * scale
      });
    }
    
    // Extract bonds (convert from 1-indexed to 0-indexed)
    const bondIndices: [number, number][] = [];
    for (let i = 0; i < bonds.aid1.length; i++) {
      bondIndices.push([
        bonds.aid1[i] - 1, // Convert to 0-indexed
        bonds.aid2[i] - 1  // Convert to 0-indexed
      ]);
    }
    
    return { vertices, bondIndices };
  } catch (error) {
    console.error('Error during C60 data extraction:', error);
    // Re-throw to ensure the error is propagated
    throw error; 
  }
}

// Initialize C60 data from PubChem JSON
const { vertices: C60_COORDINATES, bondIndices: BOND_INDICES } = extractC60DataFromJson();

// Adjacency list type
type AdjacencyList = Map<number, number[]>;

// Build adjacency list from bond data
function buildAdjacencyList(bonds: [number, number][]): AdjacencyList {
  console.log('🔧 buildAdjacencyList: Starting with bonds:', bonds.length);
  const adjacencyList = new Map<number, number[]>();
  
  // Initialize all vertices
  for (let i = 0; i < 60; i++) {
    adjacencyList.set(i, []);
  }
  
  // Add bonds
  for (const [from, to] of bonds) {
    if (from < 60 && to < 60) {
      adjacencyList.get(from)?.push(to);
      adjacencyList.get(to)?.push(from);
    }
  }
  
  console.log('🔧 buildAdjacencyList: Final adjacency list size:', adjacencyList.size);
  console.log('🔧 buildAdjacencyList: Sample connections (vertex 0):', adjacencyList.get(0));
  console.log('🔧 buildAdjacencyList: Sample connections (vertex 1):', adjacencyList.get(1));
  return adjacencyList;
}

// Calculate the geometric center of C60
function calculateC60Center(vertices: Point3D[]): Point3D {
  const sum = vertices.reduce(
    (acc, vertex) => ({
      x: acc.x + vertex.x,
      y: acc.y + vertex.y,
      z: acc.z + vertex.z
    }),
    { x: 0, y: 0, z: 0 }
  );
  
  return {
    x: sum.x / vertices.length,
    y: sum.y / vertices.length,
    z: sum.z / vertices.length
  };
}

// Vector operations
function subtract(a: Point3D, b: Point3D): Point3D {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross(a: Point3D, b: Point3D): Point3D {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  };
}

function dot(a: Point3D, b: Point3D): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function normalize(v: Point3D): Point3D {
  const length = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
  if (length === 0) return { x: 0, y: 0, z: 0 };
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}

// Sort neighbors around a vertex in consistent order
function sortNeighborsAroundVertex(
  vertex: number,
  neighbors: number[],
  vertices: Point3D[],
  center: Point3D
): number[] {
  if (neighbors.length <= 2) return neighbors;
  
  const vertexPos = vertices[vertex];
  const radialVector = normalize(subtract(vertexPos, center));
  
  // Create a local coordinate system
  const firstNeighbor = vertices[neighbors[0]];
  const toFirst = normalize(subtract(firstNeighbor, vertexPos));
  const tangent1 = normalize(subtract(toFirst, { 
    x: dot(toFirst, radialVector) * radialVector.x,
    y: dot(toFirst, radialVector) * radialVector.y,
    z: dot(toFirst, radialVector) * radialVector.z
  }));
  const tangent2 = cross(radialVector, tangent1);
  
  // Calculate angles for each neighbor
  const neighborAngles = neighbors.map(neighborIdx => {
    const neighborPos = vertices[neighborIdx];
    const toNeighbor = normalize(subtract(neighborPos, vertexPos));
    const projected = subtract(toNeighbor, {
      x: dot(toNeighbor, radialVector) * radialVector.x,
      y: dot(toNeighbor, radialVector) * radialVector.y,
      z: dot(toNeighbor, radialVector) * radialVector.z
    });
    
    const x = dot(projected, tangent1);
    const y = dot(projected, tangent2);
    const angle = Math.atan2(y, x);
    
    return { index: neighborIdx, angle: angle < 0 ? angle + 2 * Math.PI : angle };
  });
  
  // Sort by angle
  neighborAngles.sort((a, b) => a.angle - b.angle);
  return neighborAngles.map(item => item.index);
}

// Detect faces using geometric analysis
function detectFaces(vertices: Point3D[], adjacencyList: AdjacencyList): { pentagons: number[][], hexagons: number[][] } {
  console.log('🔍 detectFaces: Starting face detection with', vertices.length, 'vertices');
  const center = calculateC60Center(vertices);
  console.log('🔍 detectFaces: Calculated center:', center);
  const visitedEdges = new Set<string>();
  const pentagons: number[][] = [];
  const hexagons: number[][] = [];
  
  // Helper function to create edge key
  const edgeKey = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
  
  // For each vertex, try to find faces
  for (let startVertex = 0; startVertex < 60; startVertex++) {
    const neighbors = adjacencyList.get(startVertex) || [];
    if (neighbors.length < 3) continue;
    
    // Sort neighbors around the vertex
    const sortedNeighbors = sortNeighborsAroundVertex(startVertex, neighbors, vertices, center);
    
    // Try to form faces with consecutive neighbors
    for (let i = 0; i < sortedNeighbors.length; i++) {
      const neighbor1 = sortedNeighbors[i];
      const neighbor2 = sortedNeighbors[(i + 1) % sortedNeighbors.length];
      
      const edge1 = edgeKey(startVertex, neighbor1);
      const edge2 = edgeKey(startVertex, neighbor2);
      
      // Skip if this edge combination has already been used
      if (visitedEdges.has(edge1)) continue;
      
      // Try to complete a face starting from this triangle
      const face = [startVertex];
      let currentVertex = startVertex;
      let nextVertex = neighbor1;
      
      // Trace the face
      while (face.length < 7 && nextVertex !== undefined) {
        face.push(nextVertex);
        
        // If we've returned to the start vertex, check if we have a valid face
        if (nextVertex === startVertex && face.length > 3) {
          break;
        }
        
        currentVertex = nextVertex;
        
        // Get neighbors of current vertex, sorted around the vertex
        const currentNeighbors = adjacencyList.get(currentVertex) || [];
        if (currentNeighbors.length < 2) break;
        
        const sortedCurrentNeighbors = sortNeighborsAroundVertex(currentVertex, currentNeighbors, vertices, center);
        
        // Find the previous vertex in the sorted neighbors
        const prevVertex = face[face.length - 2];
        const prevIndex = sortedCurrentNeighbors.indexOf(prevVertex);
        
        if (prevIndex === -1) break;
        
        // Get the next vertex in clockwise order (to maintain consistent face orientation)
        const nextIndex = (prevIndex + 1) % sortedCurrentNeighbors.length;
        nextVertex = sortedCurrentNeighbors[nextIndex];
        
        // Avoid infinite loops
        if (face.length > 2 && face.slice(0, -1).includes(nextVertex) && nextVertex !== startVertex) {
          break;
        }
      }
      
      // Remove the duplicate start vertex if it was added at the end
      if (face.length > 3 && face[face.length - 1] === startVertex) {
        face.pop();
      }
      
      // Check if we have a valid pentagon or hexagon that closes properly
      const lastVertex = face[face.length - 1];
      const lastNeighbors = adjacencyList.get(lastVertex) || [];
      const closesLoop = lastNeighbors.includes(startVertex);
      
      if (face.length === 5 && closesLoop) {
        pentagons.push([...face]);
        // Mark edges as visited
        for (let j = 0; j < face.length; j++) {
          const a = face[j];
          const b = face[(j + 1) % face.length];
          visitedEdges.add(edgeKey(a, b));
        }
      } else if (face.length === 6 && closesLoop) {
        hexagons.push([...face]);
        // Mark edges as visited
        for (let j = 0; j < face.length; j++) {
          const a = face[j];
          const b = face[(j + 1) % face.length];
          visitedEdges.add(edgeKey(a, b));
        }
      }
    }
  }
  
  console.log('🔍 detectFaces: Visited edges count:', visitedEdges.size);
  console.log('🔍 detectFaces: Detected pentagons count:', pentagons.length);
  console.log('🔍 detectFaces: Detected hexagons count:', hexagons.length);
  console.log('🔍 detectFaces: Pentagon samples:', pentagons.slice(0, 3));
  console.log('🔍 detectFaces: Hexagon samples:', hexagons.slice(0, 3));
  
  return { pentagons, hexagons };
}

export function generateFullereneVertices(scale: number = 1): Point3D[] {
  // Return the PubChem coordinates with optional additional scaling
  return C60_COORDINATES.map(coord => ({
    x: coord.x * scale,
    y: coord.y * scale,
    z: coord.z * scale
  }));
}

export function createFullerenePolygons(allVertices: Point3D[]): Polygon[] {
  console.log('🏗️ createFullerenePolygons: Starting with', allVertices.length, 'vertices');
  const adjacencyList = buildAdjacencyList(BOND_INDICES);
  const { pentagons, hexagons } = detectFaces(allVertices, adjacencyList);
  console.log('🏗️ createFullerenePolygons: Received', pentagons.length, 'pentagons and', hexagons.length, 'hexagons from detectFaces');
  const polygons: Polygon[] = [];
  
  // Add pentagons
  pentagons.forEach((vertices, index) => {
    const center3D = calculatePolygonCenter(vertices.map(i => allVertices[i]));
    polygons.push({
      id: index,
      type: 'pentagon',
      vertices,
      center3D,
      center2D: { x: 0, y: 0 },
      depth: 0,
      isVisible: true
    });
  });
  
  // Add hexagons
  hexagons.forEach((vertices, index) => {
    const center3D = calculatePolygonCenter(vertices.map(i => allVertices[i]));
    polygons.push({
      id: pentagons.length + index,
      type: 'hexagon',
      vertices,
      center3D,
      center2D: { x: 0, y: 0 },
      depth: 0,
      isVisible: true
    });
  });
  
  console.log('🏗️ createFullerenePolygons: Created', polygons.length, 'total polygons');
  console.log('🏗️ createFullerenePolygons: Pentagon count:', polygons.filter(p => p.type === 'pentagon').length);
  console.log('🏗️ createFullerenePolygons: Hexagon count:', polygons.filter(p => p.type === 'hexagon').length);
  console.log('🏗️ createFullerenePolygons: Sample polygon:', polygons[0]);
  return polygons;
}

export function generateBonds(): Bond[] {
  return BOND_INDICES.map(([from, to], index) => ({
    id: `bond-${index}`,
    from,
    to,
    start2D: { x: 0, y: 0 },
    end2D: { x: 0, y: 0 },
    depth: 0,
    isVisible: true
  }));
}

export function rotatePoint3D(point: Point3D, rotationX: number, rotationY: number): Point3D {
  // Rotate around Y axis first
  const cosY = Math.cos(rotationY);
  const sinY = Math.sin(rotationY);
  const x1 = point.x * cosY - point.z * sinY;
  const z1 = point.x * sinY + point.z * cosY;
  
  // Then rotate around X axis
  const cosX = Math.cos(rotationX);
  const sinX = Math.sin(rotationX);
  const y2 = point.y * cosX - z1 * sinX;
  const z2 = point.y * sinX + z1 * cosX;
  
  return { x: x1, y: y2, z: z2 };
}

export function project3DTo2D(point: Point3D, centerX: number, centerY: number, distance: number = 500): Point2D {
  const perspective = distance / (distance + point.z);
  return {
    x: centerX + point.x * perspective,
    y: centerY + point.y * perspective
  };
}

export function calculatePolygonCenter(vertices: Point3D[]): Point3D {
  const sum = vertices.reduce(
    (acc, vertex) => ({
      x: acc.x + vertex.x,
      y: acc.y + vertex.y,
      z: acc.z + vertex.z
    }),
    { x: 0, y: 0, z: 0 }
  );
  
  return {
    x: sum.x / vertices.length,
    y: sum.y / vertices.length,
    z: sum.z / vertices.length
  };
}