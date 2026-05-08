import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet icon not showing up nicely in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Icon for the actual location
const actualLocationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface GuessMapProps {
  onGuess: (lat: number, lng: number) => void;
  actualLocation: { lat: number; lng: number } | null;
  guessedLocation: { lat: number; lng: number } | null;
  isRoundOver: boolean;
  isExpanded: boolean;
  onHover: (hovering: boolean) => void;
}

function ClickHandler({ setMarker }: { setMarker: (pos: { lat: number; lng: number }) => void }) {
  useMapEvents({
    click(e) {
      setMarker({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function MapRestorer({ isRoundOver, actualLocation, guessedLocation }: { isRoundOver: boolean, actualLocation: { lat: number; lng: number } | null, guessedLocation: { lat: number; lng: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (isRoundOver && actualLocation && guessedLocation) {
      const bounds = L.latLngBounds([actualLocation, guessedLocation]);
      map.flyToBounds(bounds, { padding: [50, 50] });
    }
  }, [isRoundOver, actualLocation, guessedLocation, map]);
  return null;
}

function MapResizer({ isExpanded, isRoundOver }: { isExpanded: boolean, isRoundOver: boolean }) {
  const map = useMap();
  useEffect(() => {
    let count = 0;
    const timer = setInterval(() => {
      map.invalidateSize();
      count++;
      if (count >= 10) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [isExpanded, isRoundOver, map]);
  return null;
}

export default function GuessMap({ onGuess, actualLocation, guessedLocation, isRoundOver, isExpanded, onHover }: GuessMapProps) {
  const [localGuess, setLocalGuess] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (guessedLocation) {
      setLocalGuess(guessedLocation);
    } else {
      setLocalGuess(null);
    }
  }, [guessedLocation]);

  return (
    <div 
      className={`relative transition-all duration-300 ease-in-out bg-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden border-4 border-white
        ${isRoundOver ? 'w-full h-full rounded-none md:rounded-3xl border-0' : isExpanded ? 'w-[95vw] sm:w-[550px] rounded-2xl' : 'w-[250px] opacity-70 hover:opacity-100 rounded-xl'}
      `}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      {/* Map Header */}
      {!isRoundOver && (
        <div className="bg-slate-800 px-4 py-3 border-b border-white/10 flex justify-between items-center z-50 relative pointer-events-none">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">World Map</span>
          <div className="flex gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
          </div>
        </div>
      )}

      <div className={`relative w-full transition-all duration-300 ${isRoundOver ? 'h-full' : isExpanded ? 'h-[50vh] sm:h-[450px]' : 'h-[180px]'}`}>
        <MapContainer 
          center={[20, 0]} 
          zoom={2} 
          minZoom={2}
          className="w-full h-full bg-slate-900 z-10"
          zoomControl={false}
          worldCopyJump
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          {!isRoundOver && <ClickHandler setMarker={setLocalGuess} />}
          
          {localGuess && <Marker position={localGuess} />}
          
          {isRoundOver && actualLocation && (
            <Marker position={actualLocation} icon={actualLocationIcon} />
          )}

          {isRoundOver && actualLocation && localGuess && (
            <Polyline 
              positions={[[localGuess.lat, localGuess.lng], [actualLocation.lat, actualLocation.lng]]} 
              color="#3b82f6" 
              dashArray="10, 10" 
              weight={3} 
            />
          )}
          
          <MapRestorer isRoundOver={isRoundOver} actualLocation={actualLocation} guessedLocation={localGuess} />
          <MapResizer isExpanded={isExpanded} isRoundOver={isRoundOver} />
        </MapContainer>
      </div>

      {!isRoundOver && (
        <button
          onClick={(e) => {
             e.stopPropagation();
             if (localGuess) onGuess(localGuess.lat, localGuess.lng);
          }}
          disabled={!localGuess}
          className="w-full py-5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-lg tracking-widest transition-colors flex items-center justify-center gap-3 shadow-[inset_0_2px_0_rgba(255,255,255,0.2)] z-20 relative"
        >
          <MapPin className="w-6 h-6" /> PLACE GUESS
        </button>
      )}
    </div>
  );
}
