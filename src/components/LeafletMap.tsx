import L from 'leaflet';
import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

interface MapProps {
  guess: { lat: number; lng: number } | null;
  actual: { lat: number; lng: number } | null;
  onGuess: (pos: { lat: number; lng: number }) => void;
  gameState: 'PLAYING' | 'RESULT';
}

export default function LeafletMap({ guess, actual, onGuess, gameState }: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapObjRef = useRef<L.Map | null>(null);
  const guessMarkerRef = useRef<L.Marker | null>(null);
  const actualMarkerRef = useRef<L.Marker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  
  const onGuessRef = useRef(onGuess);
  const gameStateRef = useRef(gameState);

  useEffect(() => {
    onGuessRef.current = onGuess;
  }, [onGuess]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // Map Initialization
  useEffect(() => {
    if (!mapContainerRef.current || mapObjRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [20, 0],
      zoom: 2,
      zoomControl: false,
      attributionControl: false,
      worldCopyJump: true,
    });

    // Free OpenStreetMap-based tiles without API keys
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      minZoom: 1,
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e) => {
      // Only allow guessing if playing
      if (gameStateRef.current === 'PLAYING' && onGuessRef.current) {
        onGuessRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    });

    mapObjRef.current = map;

    return () => {
      map.remove();
      mapObjRef.current = null;
    };
  }, []);

  // Update Markers based on game state
  useEffect(() => {
    const map = mapObjRef.current;
    if (!map) return;

    // Remove old layers
    if (guessMarkerRef.current) map.removeLayer(guessMarkerRef.current);
    if (actualMarkerRef.current) map.removeLayer(actualMarkerRef.current);
    if (polylineRef.current) map.removeLayer(polylineRef.current);

    guessMarkerRef.current = null;
    actualMarkerRef.current = null;
    polylineRef.current = null;

    // Helper to generate marker SVGs completely stand-alone
    const createIcon = (color: string) => L.divIcon({
      className: 'bg-transparent border-0',
      html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2" style="width: 32px; height: 32px; filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5)); transform: translate(-50%, -100%);"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="white"></circle></svg>`,
      iconSize: [0, 0], // Sizing handled by CSS translate for precise snapping
      iconAnchor: [0, 0],
    });

    // Draw user guess
    if (guess) {
      guessMarkerRef.current = L.marker([guess.lat, guess.lng], { 
        icon: createIcon('#ef4444') // Red for guess 
      }).addTo(map);
    }

    // Draw results
    if (gameState === 'RESULT' && actual && guess) {
      actualMarkerRef.current = L.marker([actual.lat, actual.lng], { 
        icon: createIcon('#22c55e') // Green for actual location
      }).addTo(map);
      
      polylineRef.current = L.polyline(
        [[guess.lat, guess.lng], [actual.lat, actual.lng]],
        { color: 'white', opacity: 0.8, weight: 3, dashArray: '5, 10' }
      ).addTo(map);

      // Pan camera to show both points with padding
      map.flyToBounds(
         L.latLngBounds([guess.lat, guess.lng], [actual.lat, actual.lng]), 
         { padding: [50, 50], duration: 1.5 }
      );
    } else if (gameState === 'PLAYING') {
      // Reset view for next round if needed
      map.setView([20, 0], 2);
    }

  }, [guess, actual, gameState]);

  return (
    <div 
      ref={mapContainerRef} 
      className="w-full h-full z-10" 
      style={{ cursor: gameState === 'PLAYING' ? 'crosshair' : 'default' }} 
    />
  );
}
