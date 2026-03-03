declare module "@mapbox/vector-tile" 
{ 
   import Point from "@mapbox/point-geometry"; 
   export class VectorTileFeature { 
      loadGeometry(): Point[][]; 
   }
} 
