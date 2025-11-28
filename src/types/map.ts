// Map-related type definitions

// Geographic location type
export interface City {
  name: string;
  lat: number;
  lon: number;
}

// Province/State type with map visualization data
export interface Province {
  name: string;
  capital: City;
  path?: string; // SVG path for drawing province
  centerX: number;
  centerY: number;
}

// AMap (Amap Maps) global type declarations
declare global {
  interface Window {
    AMap: {
      Map: new (container: string | HTMLElement, options: Record<string, unknown>) => {
        center: [number, number];
        zoom: number;
        setCenter: (center: [number, number]) => void;
        setZoom: (zoom: number) => void;
        getAllOverlays: (type: string) => unknown[];
      };
      Marker: new (options: Record<string, unknown>) => {
        on: (event: string, handler: () => void) => void;
        setMap: (map: unknown) => void;
        getPosition: () => [number, number];
      };
      Pixel: new (x: number, y: number) => void;
      InfoWindow: new (options: Record<string, unknown>) => void;
    };
  }
}