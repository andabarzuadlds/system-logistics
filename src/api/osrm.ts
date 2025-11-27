/**
 * Servicio de cálculo de distancias y rutas usando OSRM
 * Documentación: http://project-osrm.org/docs/v5.24.0/api/
 * 
 * Nota: Este servicio usa una instancia pública de OSRM.
 * Para producción, considera usar tu propia instancia.
 */

import axios from 'axios';

export interface OSRMCoordinate {
  lat: number;
  lon: number;
}

export interface OSRMRouteResponse {
  code: string;
  routes: Array<{
    geometry: string; // Polyline encoded
    legs: Array<{
      distance: number; // en metros
      duration: number; // en segundos
      steps: Array<{
        distance: number;
        duration: number;
        geometry: string;
        maneuver: {
          type: string;
          location: [number, number];
        };
      }>;
    }>;
    distance: number; // distancia total en metros
    duration: number; // duración total en segundos
  }>;
  waypoints: Array<{
    hint: string;
    distance: number;
    name: string;
    location: [number, number];
  }>;
}

export interface OSRMDistanceResponse {
  code: string;
  distances: number[][]; // matriz de distancias en metros
  durations: number[][]; // matriz de duraciones en segundos
}

/**
 * Calcular ruta entre múltiples puntos
 * @param coordinates Array de coordenadas [lat, lon]
 * @param profile Perfil de ruta: 'driving', 'walking', 'cycling' (default: 'driving')
 */
export const getRoute = async (
  coordinates: OSRMCoordinate[],
  profile: 'driving' | 'walking' | 'cycling' = 'driving'
): Promise<OSRMRouteResponse> => {
  try {
    if (coordinates.length < 2) {
      throw new Error('Se necesitan al menos 2 coordenadas para calcular una ruta');
    }

    // Formatear coordenadas como "lon,lat;lon,lat;..."
    const coordinatesString = coordinates
      .map((coord) => `${coord.lon},${coord.lat}`)
      .join(';');

    // Usar instancia pública de OSRM (llamada directa sin interceptores)
    const baseUrl = 'https://router.project-osrm.org';
    const response = await axios.get(
      `${baseUrl}/route/v1/${profile}/${coordinatesString}`,
      {
        params: {
          overview: 'full', // 'simplified', 'full', 'false'
          geometries: 'geojson', // 'geojson', 'polyline', 'polyline6'
          steps: 'true', // incluir pasos detallados
          alternatives: 'false', // no incluir rutas alternativas
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Error al calcular ruta OSRM:', error);
    throw error;
  }
};

/**
 * Calcular matriz de distancias entre múltiples puntos
 * Útil para optimización de rutas
 * @param coordinates Array de coordenadas [lat, lon]
 * @param profile Perfil de ruta
 */
export const getDistanceMatrix = async (
  coordinates: OSRMCoordinate[],
  profile: 'driving' | 'walking' | 'cycling' = 'driving'
): Promise<OSRMDistanceResponse> => {
  try {
    if (coordinates.length < 2) {
      throw new Error('Se necesitan al menos 2 coordenadas para calcular distancias');
    }

    const coordinatesString = coordinates
      .map((coord) => `${coord.lon},${coord.lat}`)
      .join(';');

    const baseUrl = 'https://router.project-osrm.org';
    const response = await axios.get(
      `${baseUrl}/table/v1/${profile}/${coordinatesString}`,
      {
        params: {
          annotations: 'distance,duration',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Error al calcular matriz de distancias OSRM:', error);
    throw error;
  }
};

/**
 * Calcular distancia y duración entre dos puntos
 */
export const getDistance = async (
  from: OSRMCoordinate,
  to: OSRMCoordinate,
  profile: 'driving' | 'walking' | 'cycling' = 'driving'
): Promise<{ distance: number; duration: number }> => {
  try {
    const route = await getRoute([from, to], profile);
    
    if (route.routes.length === 0) {
      throw new Error('No se pudo calcular la ruta');
    }

    return {
      distance: route.routes[0].distance, // en metros
      duration: route.routes[0].duration, // en segundos
    };
  } catch (error) {
    console.error('Error al calcular distancia:', error);
    throw error;
  }
};

