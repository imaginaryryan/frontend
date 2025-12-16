import React from 'react';
import L from 'leaflet';

// Define custom icons for different fault statuses
export const faultIcons = {
  pending: new L.Icon({
    iconUrl: '/images/marker-icon-red.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: '/images/marker-shadow.png',
    shadowSize: [41, 41],
  }),
  in_progress: new L.Icon({
    iconUrl: '/images/marker-icon-yellow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: '/images/marker-shadow.png',
    shadowSize: [41, 41],
  }),
  resolved: new L.Icon({
    iconUrl: '/images/marker-icon-green.png', 
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: '/images/marker-shadow.png',
    shadowSize: [41, 41],
  }),
  closed: new L.Icon({
    iconUrl: '/images/marker-icon-grey.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: '/images/marker-shadow.png',
    shadowSize: [41, 41],
  }),
  default: new L.Icon({
    iconUrl: '/images/marker-icon.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: '/images/marker-shadow.png',
    shadowSize: [41, 41],
  }),
};

// Helper function to get icon based on status
export const getIconForStatus = (status: string): L.Icon => {
  return faultIcons[status as keyof typeof faultIcons] || faultIcons.default;
};