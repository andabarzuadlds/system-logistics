import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Box } from '@mui/material';
import { PuntoEntrega } from '../api/rutas';
import { PUNTO_INICIO_RUTAS } from '../utils/constants';

// Fix para los iconos de Leaflet en React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface MapaRutaProps {
  puntos: PuntoEntrega[];
}

export const MapaRuta: React.FC<MapaRutaProps> = ({ puntos }) => {
  const puntosConCoordenadas = puntos.filter(
    (p) => p.lat != null && p.lng != null && !isNaN(Number(p.lat)) && !isNaN(Number(p.lng))
  );

  if (puntosConCoordenadas.length === 0) {
    return (
      <Box
        sx={{
          height: 400,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'grey.100',
        }}
      >
        No hay coordenadas para mostrar
      </Box>
    );
  }

  // Calcular centro del mapa incluyendo el punto de inicio
  const todasLasCoordenadas = [
    { lat: PUNTO_INICIO_RUTAS.lat, lng: PUNTO_INICIO_RUTAS.lng },
    ...puntosConCoordenadas.map((p) => ({ lat: Number(p.lat), lng: Number(p.lng) })),
  ];
  const centroLat =
    todasLasCoordenadas.reduce((sum, p) => sum + p.lat, 0) / todasLasCoordenadas.length;
  const centroLng =
    todasLasCoordenadas.reduce((sum, p) => sum + p.lng, 0) / todasLasCoordenadas.length;

  // Ordenar puntos por orden
  const puntosOrdenados = [...puntosConCoordenadas].sort((a, b) => a.orden - b.orden);

  // Crear array de coordenadas para la polilínea (convertir a número)
  const coordenadasRuta = puntosOrdenados.map((p) => [
    Number(p.lat),
    Number(p.lng),
  ] as [number, number]);

  return (
    <Box sx={{ height: { xs: 300, sm: 400 }, width: '100%', borderRadius: 1, overflow: 'hidden' }}>
      <MapContainer
        center={[centroLat, centroLng]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Marcador del punto de inicio (depósito) */}
        <Marker
          position={[PUNTO_INICIO_RUTAS.lat, PUNTO_INICIO_RUTAS.lng]}
          icon={
            new L.DivIcon({
              html: `
                <div style="
                  background-color: #4caf50;
                  color: white;
                  border-radius: 50%;
                  width: 35px;
                  height: 35px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: bold;
                  font-size: 14px;
                  border: 3px solid white;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                ">
                  🏢
                </div>
              `,
              className: 'custom-marker-start',
              iconSize: [35, 35],
              iconAnchor: [17.5, 17.5],
            })
          }
        >
          <Popup>
            <div>
              <strong>Punto de Inicio</strong>
              <br />
              <strong>Depósito/Almacén</strong>
              <br />
              Coordenadas: {PUNTO_INICIO_RUTAS.lat.toFixed(6)}, {PUNTO_INICIO_RUTAS.lng.toFixed(6)}
            </div>
          </Popup>
        </Marker>

        {/* Polilínea de la ruta (desde inicio hasta el primer punto y entre puntos) */}
        {coordenadasRuta.length > 0 && (
          <>
            {/* Línea desde el punto de inicio al primer punto */}
            <Polyline
              positions={[
                [PUNTO_INICIO_RUTAS.lat, PUNTO_INICIO_RUTAS.lng],
                coordenadasRuta[0],
              ]}
              color="#4caf50"
              weight={3}
              opacity={0.6}
              dashArray="5, 5"
            />
            {/* Línea entre puntos de entrega */}
            {coordenadasRuta.length > 1 && (
              <Polyline
                positions={coordenadasRuta}
                color="#1976d2"
                weight={4}
                opacity={0.7}
              />
            )}
            {/* Línea desde el último punto de vuelta al inicio */}
            <Polyline
              positions={[
                coordenadasRuta[coordenadasRuta.length - 1],
                [PUNTO_INICIO_RUTAS.lat, PUNTO_INICIO_RUTAS.lng],
              ]}
              color="#ff9800"
              weight={3}
              opacity={0.6}
              dashArray="5, 5"
            />
          </>
        )}

        {/* Marcadores de puntos */}
        {puntosOrdenados.map((punto) => (
          <Marker
            key={punto.id}
            position={[Number(punto.lat), Number(punto.lng)]}
            icon={
              new L.DivIcon({
                html: `
                  <div style="
                    background-color: #1976d2;
                    color: white;
                    border-radius: 50%;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 12px;
                    border: 2px solid white;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                  ">
                    ${punto.orden}
                  </div>
                `,
                className: 'custom-marker',
                iconSize: [30, 30],
                iconAnchor: [15, 15],
              })
            }
          >
            <Popup>
              <div>
                <strong>Punto {punto.orden}</strong>
                <br />
                <strong>Cliente:</strong> {punto.cliente_nombre}
                <br />
                <strong>Dirección:</strong> {punto.direccion}
                <br />
                <strong>Bultos:</strong> {punto.bultos}
                <br />
                <strong>Estado:</strong> {punto.estado}
                {punto.ventana_horaria_desde && punto.ventana_horaria_hasta && (
                  <>
                    <br />
                    <strong>Ventana:</strong> {punto.ventana_horaria_desde} -{' '}
                    {punto.ventana_horaria_hasta}
                  </>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Box>
  );
};

