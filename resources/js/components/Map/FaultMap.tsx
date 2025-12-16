// resources/js/components/Map/FaultMap.tsx
import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getIconForStatus } from './MapMarkers';

// Fix for the marker icon in React + Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/images/marker-icon-2x.png',
  iconUrl: '/images/marker-icon.png',
  shadowUrl: '/images/marker-shadow.png',
});

// Define interfaces for props and data
interface FaultMapProps {
  faults?: FaultData[];
  height?: string;
  center?: [number, number];
  zoom?: number;
  onLocationSelect?: (location: {lat: number; lng: number}) => void;
}

interface FaultData {
  id: number;
  title: string;
  status: string;
  severity: number;
  latitude: number;
  longitude: number;
  address?: string;
}

// Location selection handler component
const LocationSelector: React.FC<{onSelect: (location: {lat: number; lng: number}) => void}> = ({ onSelect }) => {
  const map = useMap();
  
  useEffect(() => {
    if (!onSelect) return;
    
    const handleClick = (e: L.LeafletMouseEvent) => {
      onSelect({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
    };
    
    map.on('click', handleClick);
    
    return () => {
      map.off('click', handleClick);
    };
  }, [map, onSelect]);
  
  return null;
};

// Zimbabwe bounds component to fit map to Zimbabwe
const ZimbabweBounds: React.FC = () => {
  const map = useMap();
  
  useEffect(() => {
    // Set bounds to cover all of Zimbabwe
    const zimbabweBounds = L.latLngBounds(
      // Southwest corner
      [-22.5, 25.0],
      // Northeast corner
      [-15.5, 33.0]
    );
    
    map.fitBounds(zimbabweBounds);
  }, [map]);
  
  return null;
};

// This function calculates the center point outside of component render cycle
const calculateMapCenter = (
  faults: FaultData[] | undefined, 
  defaultCenter: [number, number]
): [number, number] => {
  if (!faults || faults.length === 0) {
    return defaultCenter;
  }
  
  // Default Zimbabwe center
  const isDefaultCenter = 
    defaultCenter[0] === -19.015438 && 
    defaultCenter[1] === 29.154857;
  
  if (isDefaultCenter) {
    const latitudes = faults.map(fault => fault.latitude);
    const longitudes = faults.map(fault => fault.longitude);
    
    const avgLat = latitudes.reduce((a, b) => a + b, 0) / latitudes.length;
    const avgLng = longitudes.reduce((a, b) => a + b, 0) / longitudes.length;
    
    return [avgLat, avgLng];
  }
  
  return defaultCenter;
};

const FaultMap: React.FC<FaultMapProps> = ({ 
  faults = [], 
  height = '400px', 
  // Default center at approximate center of Zimbabwe
  center = [-19.015438, 29.154857], 
  // Default zoom level for Zimbabwe
  zoom = 7, 
  onLocationSelect = null 
}) => {
  const mapRef = useRef<L.Map | null>(null);
  
  // Calculate center once before render, not in a useState/useEffect cycle
  const mapCenter = calculateMapCenter(faults, center);

  return (
    <MapContainer 
      center={mapCenter}
      zoom={zoom} 
      style={{ height, width: '100%' }}
      ref={mapRef}
    >
      {/* Add Zimbabwe bounds component when no specific center/zoom is provided */}
      {center[0] === -19.015438 && center[1] === 29.154857 && <ZimbabweBounds />}
      
      {onLocationSelect && <LocationSelector onSelect={onLocationSelect} />}
      
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {faults.map(fault => (
        <Marker 
          key={fault.id} 
          position={[fault.latitude, fault.longitude]}
          icon={getIconForStatus(fault.status)}
        >
          <Popup>
            <div>
              <h3 className="font-bold">{fault.title}</h3>
              <p className="text-sm">
                Status: <span className="capitalize">{fault.status.replace('_', ' ')}</span>
              </p>
              <p className="text-sm">Severity: {fault.severity}/5</p>
              {fault.address && <p className="text-sm">{fault.address}</p>}
              <a 
                href={`/faults/${fault.id}`} 
                className="text-blue-500 hover:underline mt-2 inline-block"
              >
                View Details
              </a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default FaultMap;