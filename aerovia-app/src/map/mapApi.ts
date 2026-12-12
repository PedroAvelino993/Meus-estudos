/** Ponte simples entre a interface e o mapa (o mapa registra as funções ao montar). */
export const mapApi: {
  flyTo?: (lon: number, lat: number, zoom?: number) => void;
  zoomBy?: (f: number) => void;
} = {};
