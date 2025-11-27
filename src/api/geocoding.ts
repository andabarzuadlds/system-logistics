/**
 * Servicio de Geocodificación usando Nominatim (OpenStreetMap)
 * Documentación: https://nominatim.org/release-docs/develop/api/Overview/
 */

import axios from 'axios';

export interface GeocodingResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: [string, string, string, string];
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
  address?: {
    house_number?: string;
    road?: string;
    suburb?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
  };
}

export interface GeocodingOptions {
  addressdetails?: number; // 1 para incluir detalles de dirección
  limit?: number; // Número máximo de resultados (default: 1)
  format?: 'json' | 'xml' | 'geojson' | 'geocodejson';
  countrycodes?: string; // Códigos de país separados por coma (ej: "cl,ar")
  viewbox?: string; // "min_lon,min_lat,max_lon,max_lat"
  bounded?: number; // 1 para restringir a viewbox
}

/**
 * Geocodificar una dirección (dirección -> coordenadas)
 */
export const geocodeAddress = async (
  address: string,
  options: GeocodingOptions = {}
): Promise<GeocodingResult[]> => {
  try {
    // Por defecto, buscar solo en Chile si no se especifica otro país
    const countrycodes = options.countrycodes || 'cl';
    
    const params = new URLSearchParams({
      q: address,
      format: options.format || 'json',
      addressdetails: String(options.addressdetails ?? 1),
      limit: String(options.limit ?? 1),
      countrycodes,
      ...(options.viewbox && { viewbox: options.viewbox }),
      ...(options.bounded && { bounded: String(options.bounded) }),
    });

    // Usar el servicio público de Nominatim (llamada directa sin interceptores)
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      {
        headers: {
          'User-Agent': 'DLDS-Picking-Shipping/1.0', // Requerido por Nominatim
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Error en geocodificación:', error);
    throw error;
  }
};

/**
 * Geocodificación inversa (coordenadas -> dirección)
 */
export const reverseGeocode = async (
  lat: number,
  lon: number,
  options: GeocodingOptions = {}
): Promise<GeocodingResult> => {
  try {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lon),
      format: options.format || 'json',
      addressdetails: String(options.addressdetails ?? 1),
    });

    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
      {
        headers: {
          'User-Agent': 'DLDS-Picking-Shipping/1.0',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Error en geocodificación inversa:', error);
    throw error;
  }
};

