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

export {};