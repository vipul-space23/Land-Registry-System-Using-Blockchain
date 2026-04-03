import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const markerIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const currentLocationIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  className: "current-location-marker"
});

// Button that uses context from MapContainer
function LocateButton({ setPosition, onLocationSelect }) {
  const map = useMap();
  const [loading, setLoading] = useState(false);
  
  const locate = () => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (loc) => {
        const lat = loc.coords.latitude;
        const lng = loc.coords.longitude;
        setPosition([lat, lng]);
        onLocationSelect(lat, lng);
        map.setView([lat, lng], 16);
        setLoading(false);
      },
      () => {
        alert("Unable to access location.");
        setLoading(false);
      }
    );
  };

  return (
    <button
      onClick={locate}
      disabled={loading}
      className="absolute bottom-16 right-2 bg-white p-3 rounded-full shadow-lg border hover:bg-blue-50 z-[999] transition-all disabled:opacity-60"
      title="Get current location"
    >
      {loading ? "⏳" : "📍"}
    </button>
  );
}

export default function PropertyMapDisplay({ onLocationSelect }) {
  const [position, setPosition] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  function LocationSelector() {
    const map = useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        onLocationSelect(lat, lng);
        map.setView([lat, lng]);
      },
    });
    return position ? <Marker position={position} icon={markerIcon} /> : null;
  }

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (loc) => {
        const lat = loc.coords.latitude;
        const lng = loc.coords.longitude;
        setCurrentLocation([lat, lng]);
        if (!position) {
          setPosition([lat, lng]);
          onLocationSelect(lat, lng);
        }
      },
      () => console.warn("Location denied")
    );
  }, []);

  return (
    <div className="relative">
      <MapContainer
        center={position || [20.5937, 78.9629]}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: "300px", width: "100%", zIndex: 0 }}
      >
        <TileLayer 
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        
        {/* Current location marker */}
        {currentLocation && (
          <Marker position={currentLocation} icon={currentLocationIcon} title="Your current location" />
        )}
        
        {/* Selected location marker */}
        <LocationSelector />
        
        {/* Locate button */}
        <LocateButton setPosition={setPosition} onLocationSelect={onLocationSelect} />
      </MapContainer>

      {/* Info text */}
      <div className="mt-2 text-sm text-gray-600">
        {position && <p>Selected: {position[0].toFixed(4)}, {position[1].toFixed(4)}</p>}
        {currentLocation && <p className="text-blue-600">Your location: {currentLocation[0].toFixed(4)}, {currentLocation[1].toFixed(4)}</p>}
      </div>
    </div>
  );
}