export interface LocationBBox {
  name: string;
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

export const CITIES = [
  // North America
  { name: 'New York', lat: 40.7128, lng: -74.0060 },
  { name: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
  { name: 'Chicago', lat: 41.8781, lng: -87.6298 },
  { name: 'Toronto', lat: 43.6510, lng: -79.3470 },
  { name: 'San Francisco', lat: 37.7749, lng: -122.4194 },
  { name: 'Mexico City', lat: 19.4326, lng: -99.1332 },
  { name: 'Vancouver', lat: 49.2827, lng: -123.1207 },
  { name: 'Montreal', lat: 45.5017, lng: -73.5673 },
  { name: 'Miami', lat: 25.7617, lng: -80.1918 },
  { name: 'Seattle', lat: 47.6062, lng: -122.3321 },

  // South America
  { name: 'São Paulo', lat: -23.5505, lng: -46.6333 },
  { name: 'Buenos Aires', lat: -34.6037, lng: -58.3816 },
  { name: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729 },
  { name: 'Lima', lat: -12.0464, lng: -77.0428 },
  { name: 'Bogotá', lat: 4.7110, lng: -74.0721 },
  { name: 'Santiago', lat: -33.4489, lng: -70.6693 },
  { name: 'Caracas', lat: 10.4806, lng: -66.9036 },
  { name: 'Quito', lat: -0.1807, lng: -78.4678 },

  // Europe (Reduced slightly to balance)
  { name: 'Paris', lat: 48.8566, lng: 2.3522 },
  { name: 'London', lat: 51.5074, lng: -0.1278 },
  { name: 'Rome', lat: 41.9028, lng: 12.4964 },
  { name: 'Berlin', lat: 52.5200, lng: 13.4050 },
  { name: 'Madrid', lat: 40.4168, lng: -3.7038 },
  { name: 'Amsterdam', lat: 52.3676, lng: 4.9041 },
  { name: 'Istanbul', lat: 41.0082, lng: 28.9784 },
  { name: 'Vienna', lat: 48.2082, lng: 16.3738 },
  { name: 'Prague', lat: 50.0755, lng: 14.4378 },
  { name: 'Stockholm', lat: 59.3293, lng: 18.0686 },

  // Asia
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { name: 'Seoul', lat: 37.5665, lng: 126.9780 },
  { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { name: 'Bangkok', lat: 13.7563, lng: 100.5018 },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Dubai', lat: 25.2048, lng: 55.2708 },
  { name: 'Hong Kong', lat: 22.3193, lng: 114.1694 },
  { name: 'Taipei', lat: 25.0330, lng: 121.5654 },
  { name: 'Manila', lat: 14.5995, lng: 120.9842 },
  { name: 'Jakarta', lat: -6.2088, lng: 106.8456 },
  { name: 'Kuala Lumpur', lat: 3.1390, lng: 101.6869 },
  { name: 'Ho Chi Minh City', lat: 10.8231, lng: 106.6297 },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },

  // Africa
  { name: 'Cape Town', lat: -33.9249, lng: 18.4241 },
  { name: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { name: 'Nairobi', lat: -1.2921, lng: 36.8219 },
  { name: 'Lagos', lat: 6.5244, lng: 3.3792 },
  { name: 'Casablanca', lat: 33.5731, lng: -7.5898 },
  { name: 'Johannesburg', lat: -26.2041, lng: 28.0473 },
  { name: 'Accra', lat: 5.6037, lng: -0.1870 },
  { name: 'Dakar', lat: 14.7167, lng: -17.4677 },

  // Oceania
  { name: 'Sydney', lat: -33.8688, lng: 151.2093 },
  { name: 'Melbourne', lat: -37.8136, lng: 144.9631 },
  { name: 'Auckland', lat: -36.8485, lng: 174.7633 },
  { name: 'Brisbane', lat: -27.4698, lng: 153.0251 },
  { name: 'Perth', lat: -31.9505, lng: 115.8605 },
  { name: 'Wellington', lat: -41.2865, lng: 174.7762 },
];

export function getRandomRegion(): {minLng: number, minLat: number, maxLng: number, maxLat: number} {
  const city = CITIES[Math.floor(Math.random() * CITIES.length)];
  // Add an offset to spread out within approx 20km of the city center
  const latOff = (Math.random() - 0.5) * 0.4;
  const lngOff = (Math.random() - 0.5) * 0.4;
  
  // The bbox width will be larger (0.05 degrees ~ 5km) to ensure faster hits
  const w = 0.05;
  return {
    minLat: city.lat + latOff - w,
    maxLat: city.lat + latOff + w,
    minLng: city.lng + lngOff - w,
    maxLng: city.lng + lngOff + w
  };
}
