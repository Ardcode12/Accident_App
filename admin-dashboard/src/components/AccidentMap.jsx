import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function FitMarkers({ positions }) {
  const map = useMap()
  if (positions.length > 1) map.fitBounds(positions, { padding: [32, 32] })
  return null
}

export default function AccidentMap({ accident }) {
  const accidentPosition = [Number(accident.location_lat), Number(accident.location_lng)]
  const hospitalPosition = accident.hospital_lat != null && accident.hospital_lng != null
    ? [Number(accident.hospital_lat), Number(accident.hospital_lng)]
    : null
  if (!accidentPosition.every(Number.isFinite)) return null
  const positions = hospitalPosition?.every(Number.isFinite) ? [accidentPosition, hospitalPosition] : [accidentPosition]

  return (
    <div className="accident-map">
      <MapContainer center={accidentPosition} zoom={14} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={accidentPosition}>
          <Popup><strong>Accident #{accident.id}</strong><br />{accident.location_address || 'Reported location'}</Popup>
        </Marker>
        {positions.length > 1 && (
          <Marker position={hospitalPosition}>
            <Popup><strong>{accident.hospital_name}</strong><br />{accident.hospital_address}</Popup>
          </Marker>
        )}
        <FitMarkers positions={positions} />
      </MapContainer>
    </div>
  )
}
