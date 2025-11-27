export const API_BASE_URL = 'https://api.dlds.cl';

export const MAX_PHOTO_SIZE_MB = 5;
export const MAX_PHOTOS = 10;

export const BULTO_ESTADOS = {
  PENDIENTE: 'pendiente',
  ESCANEADO: 'escaneado',
  ENTREGADO: 'entregado',
} as const;

export const PEDIDO_ESTADOS = {
  PENDIENTE: 'pendiente',
  EN_PROCESO: 'en_proceso',
  EN_CAMINO: 'en_camino',
  ENTREGADO: 'entregado',
  COMPLETADO: 'completado',
} as const;

// Punto de inicio fijo para las rutas (depósito/almacén)
export const PUNTO_INICIO_RUTAS = {
  lat: -33.487775536285746,
  lng: -70.60324345516638,
} as const;

