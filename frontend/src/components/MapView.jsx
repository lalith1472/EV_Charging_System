import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';

// Fix for default marker icons in Leaflet with React
// Ideally, use custom SVG icons for a premium feel
const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const offlineIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to recenter map when stations change
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

const MapView = ({ stations }) => {
  const navigate = useNavigate();
  // Default to Bangalore
  const [center, setCenter] = useState([12.9716, 77.5946]);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    // Try to get user's current location
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCenter([latitude, longitude]);
          setUserLocation([latitude, longitude]);
        },
        (error) => {
          console.error("Error obtaining geolocation:", error);
          // Fallback to first station if user denies geolocation
          if (stations && stations.length > 0) {
            setCenter([stations[0].LATITUDE || stations[0].latitude, stations[0].LONGITUDE || stations[0].longitude]);
          }
        }
      );
    } else if (stations && stations.length > 0) {
      setCenter([stations[0].LATITUDE || stations[0].latitude, stations[0].LONGITUDE || stations[0].longitude]);
    }
  }, [stations]);

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-gray-800 shadow-xl z-0 bg-black">
      <MapContainer center={center} zoom={13} className="w-full h-full bg-black" zoomControl={false}>
        {/* Esri World Imagery maps for Satellite view */}
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        />
        <MapUpdater center={center} />
        {stations.map(station => {
          const isActive = station.IS_ACTIVE === 1 || station.IS_ACTIVE === '1' || station.is_active === 1 || (station.status || '').toLowerCase() === 'active' || (station.status || '').toLowerCase() === 'available';
          const lat = station.LATITUDE || station.latitude;
          const lng = station.LONGITUDE || station.longitude;
          
          if (!lat || !lng) return null;

          return (
            <Marker 
              key={station.STATION_ID || station.station_id} 
              position={[lat, lng]} 
              icon={isActive ? customIcon : offlineIcon}
            >
              <Popup className="premium-popup">
                <div className="p-2">
                  <h3 className="font-bold text-lg mb-1 text-gray-800">{station.NAME || station.name}</h3>
                  <p className="text-xs text-gray-500 mb-3">{station.LOCATION_ADDRESS || station.location_address}</p>
                  
                  <button 
                    onClick={() => navigate(`/stations/${station.STATION_ID || station.station_id}`)}
                    className="w-full py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-lg font-bold text-sm hover:from-emerald-400 hover:to-cyan-400 transition-all shadow-lg"
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
        {userLocation && (
          <Marker 
            position={userLocation}
            icon={new L.Icon({
              iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
              shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
              iconSize: [25, 41],
              iconAnchor: [12, 41],
              popupAnchor: [1, -34],
              shadowSize: [41, 41]
            })}
          >
            <Popup className="premium-popup">
              <div className="font-bold text-gray-800 p-1">You are here</div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
      
      <style>{`
        .premium-popup .leaflet-popup-content-wrapper {
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
        }
        .premium-popup .leaflet-popup-tip {
          background: rgba(255, 255, 255, 0.95);
        }
      `}</style>
    </div>
  );
};

export default MapView;
