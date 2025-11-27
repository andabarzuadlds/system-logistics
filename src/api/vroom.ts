/**
 * Servicio de optimización de rutas usando VROOM
 * Documentación: https://github.com/VROOM-Project/vroom/blob/master/docs/API.md
 * 
 * Nota: Este servicio requiere una instancia de VROOM corriendo.
 * Puedes usar una instancia pública o desplegar la tuya propia.
 */

import axios from 'axios';

export interface VROOMJob {
  id: number;
  location: [number, number]; // [lon, lat]
  service?: number; // tiempo de servicio en segundos
  amount?: number[]; // cantidad de items (para restricciones de capacidad)
  skills?: number[]; // habilidades requeridas
  time_windows?: [[number, number]]; // ventanas horarias en segundos desde medianoche
}

export interface VROOMVehicle {
  id: number;
  profile?: 'car' | 'bike' | 'foot';
  start?: [number, number]; // [lon, lat] punto de inicio
  end?: [number, number]; // [lon, lat] punto de fin
  capacity?: number[]; // capacidad del vehículo
  skills?: number[]; // habilidades del vehículo
  time_window?: [number, number]; // ventana horaria disponible
}

export interface VROOMRequest {
  jobs: VROOMJob[];
  vehicles: VROOMVehicle[];
  options?: {
    g: boolean; // geometría en la respuesta
  };
}

export interface VROOMRoute {
  vehicle: number;
  cost: number;
  service: number;
  duration: number;
  distance: number;
  steps: Array<{
    type: 'start' | 'job' | 'end';
    arrival?: number;
    duration?: number;
    service?: number;
    waiting_time?: number;
    location?: [number, number];
    id?: number;
    job?: number;
  }>;
  geometry?: string; // GeoJSON si se solicita
}

export interface VROOMResponse {
  code: number;
  summary: {
    cost: number;
    unassigned: number;
    service: number;
    duration: number;
    waiting_time: number;
    distance: number;
  };
  unassigned?: Array<{
    id: number;
    location: [number, number];
  }>;
  routes: VROOMRoute[];
}

/**
 * Optimizar ruta usando VROOM
 * @param request Objeto con jobs y vehicles
 * @param vroomUrl URL de la instancia de VROOM (opcional)
 */
export const optimizeRoute = async (
  request: VROOMRequest,
  vroomUrl?: string
): Promise<VROOMResponse> => {
  try {
    // URL por defecto: instancia pública de VROOM (puede no estar disponible)
    // Para producción, deberías usar tu propia instancia
    const baseUrl = vroomUrl || 'https://vroom-demo.herokuapp.com';
    
    // Llamada directa sin interceptores (servicio externo)
    const response = await axios.post(`${baseUrl}/solve`, request, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 segundos de timeout
    });

    return response.data;
  } catch (error) {
    console.error('Error al optimizar ruta con VROOM:', error);
    throw error;
  }
};

/**
 * Helper para convertir puntos de entrega a jobs de VROOM
 */
export const puntosEntregaToVROOMJobs = (
  puntosEntrega: Array<{
    id: number;
    lat: number;
    lng: number;
    bultos?: number;
    ventana_horaria_desde?: string; // formato "HH:mm"
    ventana_horaria_hasta?: string; // formato "HH:mm"
    servicio_segundos?: number; // tiempo de servicio en segundos
  }>
): VROOMJob[] => {
  return puntosEntrega.map((punto) => {
    const job: VROOMJob = {
      id: punto.id,
      location: [punto.lng, punto.lat],
    };

    if (punto.bultos) {
      job.amount = [punto.bultos];
    }

    if (punto.ventana_horaria_desde && punto.ventana_horaria_hasta) {
      // Convertir "HH:mm" a segundos desde medianoche
      const [horaDesde, minutoDesde] = punto.ventana_horaria_desde.split(':').map(Number);
      const [horaHasta, minutoHasta] = punto.ventana_horaria_hasta.split(':').map(Number);
      
      const segundosDesde = horaDesde * 3600 + minutoDesde * 60;
      const segundosHasta = horaHasta * 3600 + minutoHasta * 60;
      
      job.time_windows = [[segundosDesde, segundosHasta]];
    }

    if (punto.servicio_segundos) {
      job.service = punto.servicio_segundos;
    }

    return job;
  });
};

/**
 * Helper para convertir vehículo a formato VROOM
 */
export const vehiculoToVROOMVehicle = (
  vehiculo: {
    id: number;
    capacidad_bultos?: number;
    lat_inicio?: number;
    lng_inicio?: number;
    lat_fin?: number;
    lng_fin?: number;
  },
  index: number = 0
): VROOMVehicle => {
  const vehicle: VROOMVehicle = {
    id: vehiculo.id || index,
  };

  if (vehiculo.lat_inicio !== undefined && vehiculo.lng_inicio !== undefined) {
    vehicle.start = [vehiculo.lng_inicio, vehiculo.lat_inicio];
  }

  if (vehiculo.lat_fin !== undefined && vehiculo.lng_fin !== undefined) {
    vehicle.end = [vehiculo.lng_fin, vehiculo.lat_fin];
  }

  if (vehiculo.capacidad_bultos) {
    vehicle.capacity = [vehiculo.capacidad_bultos];
  }

  return vehicle;
};

