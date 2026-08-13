export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface Polygon {
  id: number;
  type: 'pentagon' | 'hexagon';
  vertices: number[];
  center3D: Point3D;
  center2D: Point2D;
  depth: number;
  isVisible: boolean;
  imageSrc?: string;
}

export interface Bond {
  id: string;
  from: number;
  to: number;
  start2D: Point2D;
  end2D: Point2D;
  depth: number;
  isVisible: boolean;
}

export interface RotationState {
  x: number;
  y: number;
}

export interface MouseState {
  isDragging: boolean;
  lastX: number;
  lastY: number;
}