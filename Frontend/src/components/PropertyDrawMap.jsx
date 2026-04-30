import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";

export default function PropertyDrawMap({ onLocationSelect, onGeometryChange }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const drawnLayersRef = useRef(null);
  const [drawnGeometry, setDrawnGeometry] = useState(null);
  const [currentLocation, setCurrentLocation] = useState([20.5937, 78.9629]);
  const [locating, setLocating] = useState(false);

  const handleLocate = () => {
    if (!mapInstanceRef.current) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        mapInstanceRef.current.setView([latitude, longitude], 16);
        setLocating(false);
      },
      () => {
        alert("Unable to access location.");
        setLocating(false);
      }
    );
  };

  useEffect(() => {
    if (mapInstanceRef.current) return; // prevent double-init

    const map = L.map(mapRef.current, {
      center: currentLocation,
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    // Feature group to hold drawn shapes
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    drawnLayersRef.current = drawnItems;

    // Draw controls — polygon + rectangle only (appropriate for land parcels)
    const drawControl = new L.Control.Draw({
      edit: {
        featureGroup: drawnItems,
        remove: true,
      },
      draw: {
        polygon: {
          allowIntersection: false,
          showArea: true,
          shapeOptions: {
            color: "#1E3A5F",
            fillColor: "#1E3A5F",
            fillOpacity: 0.25,
            weight: 2,
          },
        },
        rectangle: false,
        polyline: false,
        circle: false,
        circlemarker: false,
        marker: false,
      },
    });
    map.addControl(drawControl);

    // When a shape is drawn
    map.on(L.Draw.Event.CREATED, (e) => {
      drawnItems.clearLayers();
      drawnItems.addLayer(e.layer);

      const geo = e.layer.toGeoJSON();
      setDrawnGeometry(geo);
      if (onGeometryChange) onGeometryChange(geo);

      // Set center of drawn shape as location
      const bounds = e.layer.getBounds();
      const center = bounds.getCenter();
      if (onLocationSelect) onLocationSelect(center.lat, center.lng);
    });

    map.on(L.Draw.Event.EDITED, (e) => {
      const layers = e.layers;
      let geo = null;
      layers.eachLayer((layer) => {
        geo = layer.toGeoJSON();
      });
      if (geo) {
        setDrawnGeometry(geo);
        if (onGeometryChange) onGeometryChange(geo);
        const bounds = drawnLayersRef.current.getBounds();
        const center = bounds.getCenter();
        if (onLocationSelect) onLocationSelect(center.lat, center.lng);
      }
    });

    map.on(L.Draw.Event.DELETED, () => {
      setDrawnGeometry(null);
      if (onGeometryChange) onGeometryChange(null);
    });

    mapInstanceRef.current = map;

    // Get user location and fly to it
    navigator.geolocation?.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setCurrentLocation([latitude, longitude]);
      map.setView([latitude, longitude], 16);

      // Add a soft current-location marker
      L.circleMarker([latitude, longitude], {
        radius: 8,
        color: "#1D4ED8",
        fillColor: "#3B82F6",
        fillOpacity: 0.7,
        weight: 2,
      })
        .addTo(map)
        .bindPopup("Your current location");
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} style={{ height: "100%", width: "100%", zIndex: 0 }} />

      {/* Instruction overlay */}
      {!drawnGeometry && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[999] bg-white/95 backdrop-blur-sm border border-slate-200 rounded-2xl px-4 py-2.5 shadow-lg pointer-events-none whitespace-nowrap">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest text-center">
            🖊 Click points on the map to draw custom boundary. Click first point to finish.
          </p>
        </div>
      )}

      {drawnGeometry && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[999] bg-[#1E3A5F]/95 backdrop-blur-sm border border-blue-700 rounded-2xl px-4 py-2.5 shadow-lg pointer-events-none">
          <p className="text-[10px] font-black text-white uppercase tracking-widest text-center">
            ✅ Boundary Captured
          </p>
        </div>
      )}

      {/* Locate Current User Button */}
      <button
        type="button"
        onClick={handleLocate}
        disabled={locating}
        className="absolute bottom-6 right-4 z-[999] bg-white text-slate-800 p-3 rounded-2xl shadow-lg border border-slate-200 hover:bg-slate-50 transition-all disabled:opacity-60 flex items-center justify-center group"
        title="Go to my location"
      >
         <span className="text-xl group-hover:scale-110 transition-transform">{locating ? "⏳" : "📍"}</span>
      </button>
    </div>
  );
}
