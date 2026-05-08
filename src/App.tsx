/// <reference types="vite/client" />
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import MapillaryViewer from './components/MapillaryViewer';
import GuessMap from './components/GuessMap';
import TokenSetup from './components/TokenSetup';
import { getRandomMapillaryImage, MapillaryImage } from './lib/mapillaryApi';
import { computeDistanceBetween, calculateScore } from './lib/math';
import { Loader2, AlertCircle, MapPin, Globe, Navigation } from 'lucide-react';

const MAX_ROUNDS = 5;

export default function App() {
  const [token, setToken] = useState<string | null>(import.meta.env.VITE_MAPILLARY_ACCESS_TOKEN || null);
  
  const playedIdsRef = useRef<string[]>([]);
  const [round, setRound] = useState(1);
  const [totalScore, setTotalScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const [currentLocation, setCurrentLocation] = useState<MapillaryImage | null>(null);
  const [guessedLocation, setGuessedLocation] = useState<{lat: number, lng: number} | null>(null);
  
  const [isRoundOver, setIsRoundOver] = useState(false);
  const [roundScore, setRoundScore] = useState<{score: number, distance: number} | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMapExpanded, setIsMapExpanded] = useState(false);

  const startGame = () => {
    setHasStarted(true);
    setRound(1);
    setTotalScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    playedIdsRef.current = []; // Reset for new game
    if (token) loadNextLocation(token);
  };

  const loadNextLocation = useCallback(async (activeToken: string) => {
    setIsLoading(true);
    setError(null);
    setGuessedLocation(null);
    setIsRoundOver(false);
    setRoundScore(null);
    setLocationName(null);
    setIsMapExpanded(false);

    try {
      const location = await getRandomMapillaryImage(activeToken, playedIdsRef.current);
      if (location) {
        playedIdsRef.current.push(location.id);
        setCurrentLocation(location);
      } else {
        setError('Could not find a valid street view image. Please try again.');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('Invalid Mapillary Access Token')) {
        setToken(null);
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only load if started, not over, token exists, etc.
    if (hasStarted && token && !currentLocation && !isLoading && !isGameOver && !error) {
      loadNextLocation(token);
    }
  }, [hasStarted, token, loadNextLocation, currentLocation, isLoading, isGameOver, error]);

  const handleGuess = async (lat: number, lng: number) => {
    if (!currentLocation) return;
    
    const distanceMeters = computeDistanceBetween(currentLocation.lat, currentLocation.lng, lat, lng);
    const score = calculateScore(distanceMeters);
    
    setGuessedLocation({lat, lng});
    setRoundScore({ score, distance: distanceMeters });
    setIsRoundOver(true);
    setIsMapExpanded(true); // Keep map expanded after round over

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${currentLocation.lat}&lon=${currentLocation.lng}`, {
        headers: { 'User-Agent': 'OpenGuessrApp' }
      });
      const data = await res.json();
      if (data && data.address) {
        const city = data.address.city || data.address.town || data.address.village || data.address.suburb || data.address.county || data.address.state || '';
        const country = data.address.country || '';
        const locationParts = [city, country].filter(Boolean);
        // Deduplicate in case city and country are the same
        const uniqueParts = Array.from(new Set(locationParts));
        setLocationName(uniqueParts.join(', '));
      }
    } catch (e) {
      console.warn("Could not inverse geocode location", e);
    }
  };

  const nextRound = () => {
    setTotalScore(prev => prev + (roundScore?.score || 0));
    
    if (round < MAX_ROUNDS) {
      setRound(prev => prev + 1);
      if (token) loadNextLocation(token);
    } else {
      setIsGameOver(true);
    }
  };

  if (!token) {
    return <TokenSetup onSaveToken={(t) => setToken(t)} />;
  }

  return (
    <div className="w-full h-screen bg-slate-900 text-white font-sans overflow-hidden flex flex-col relative">
      
      {/* Background Viewer */}
      {hasStarted && !isGameOver && currentLocation && !error && (
        <div className="absolute inset-0 bg-slate-900 z-0">
           <MapillaryViewer 
             imageId={currentLocation.id} 
             accessToken={token}
             onPositionChanged={(lat, lng) => setCurrentLocation(prev => prev ? {...prev, lat, lng} : null)}
           />
           {/* Add a subtle overlay so UI pops */}
           <div className="absolute inset-0 bg-slate-900/10 pointer-events-none"></div>
        </div>
      )}

      {/* Start Game View */}
      {!hasStarted && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 z-50 overflow-hidden">
          {/* Animated Background Image */}
          <div 
            className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center opacity-30 animate-pan-slow scale-110" 
          />
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />
          
          {/* Floating decorative elements */}
          <motion.div 
            animate={{ y: [-10, 10, -10], rotate: [0, 5, 0] }} 
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} 
            className="absolute top-[20%] left-[15%] text-emerald-500/30 blur-[2px]"
          >
            <MapPin className="w-24 h-24" />
          </motion.div>
          
          <motion.div 
            animate={{ y: [15, -15, 15], rotate: [0, -10, 0] }} 
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }} 
            className="absolute bottom-[30%] right-[10%] text-sky-500/20 blur-[3px]"
          >
            <Globe className="w-32 h-32" />
          </motion.div>

          <motion.div 
            animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }} 
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }} 
            className="absolute top-[60%] left-[25%] text-emerald-400/20 blur-[1px]"
          >
            <Navigation className="w-16 h-16 transform -rotate-45" />
          </motion.div>

          <div className="relative z-10 w-full max-w-2xl px-6 flex flex-col items-center">
            {/* Logo/Icon Container */}
            <div className="relative mb-8 group">
              <div className="absolute inset-0 bg-emerald-500 blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 rounded-full" />
              <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-2xl relative transform transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3">
                 <Globe className="w-24 h-24 text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.8)]" />
              </div>
            </div>
            
            {/* Title Section */}
            <div className="text-center mb-6">
              <h1 className="text-6xl md:text-7xl mb-2 font-game tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-white via-emerald-100 to-emerald-400 drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                OPENGUESSR
              </h1>
              <p className="text-emerald-400/80 font-kanit text-sm md:text-base font-medium tracking-[0.2em] uppercase">
                A World Exploration Game
              </p>
            </div>
            
            {/* Mission Briefing Box */}
            <div className="bg-slate-900/40 backdrop-blur-xl rounded-2xl p-6 md:p-8 mb-8 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] max-w-lg w-full transform transition-all duration-500 hover:border-emerald-500/30">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4 text-slate-300">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 border border-emerald-500/30">
                    <MapPin className="w-5 h-5 text-emerald-400" />
                  </div>
                  <p className="text-sm md:text-base font-medium">Dropped into <strong className="text-white">5 random locations</strong> worldwide.</p>
                </div>
                <div className="flex items-center gap-4 text-slate-300">
                  <div className="w-10 h-10 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0 border border-sky-500/30">
                    <Navigation className="w-5 h-5 text-sky-400" />
                  </div>
                  <p className="text-sm md:text-base font-medium">Explore the surroundings and <strong className="text-white">guess where you are</strong>.</p>
                </div>
              </div>
            </div>

            {/* Play Button - Fixed at bottom for playfulness and reachability */}
            <div className="w-full flex justify-center">
              <button 
                onClick={startGame}
                className="relative group w-full max-w-md py-5 sm:py-6 rounded-[2rem] overflow-hidden transition-all duration-300 hover:scale-[1.03] active:scale-95 shadow-[0_10px_40px_rgba(16,185,129,0.3)] hover:shadow-[0_20px_60px_rgba(16,185,129,0.5)] bg-emerald-500 border-b-8 border-emerald-700"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                <span className="relative z-10 flex items-center justify-center gap-4 text-white font-kanit font-black text-3xl sm:text-4xl tracking-widest drop-shadow-lg">
                  PLAY NOW
                  <Navigation className="w-8 h-8 sm:w-10 sm:h-10 transition-transform duration-500 group-hover:translate-x-3 group-hover:-translate-y-2 fill-white/20" />
                </span>
              </button>
            </div>
            
          </div>
        </div>
      )}

      {/* Loading & Error States overlaying the viewer */}
      {hasStarted && !isGameOver && isLoading && (
        <div className="absolute inset-0 z-40 bg-slate-900 flex flex-col items-center justify-center text-white">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-400 mb-4" />
          <h2 className="text-xl font-semibold tracking-wider text-slate-300">Finding a random street...</h2>
        </div>
      )}

      {hasStarted && !isGameOver && error && !isLoading && (
        <div className="absolute inset-0 z-40 bg-slate-900 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-red-500/30 text-white p-8 rounded-3xl shadow-2xl max-w-lg text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-6 text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
            <h2 className="text-2xl font-black mb-3">Oops! Something went wrong</h2>
            <p className="mb-8 text-slate-400 font-medium leading-relaxed">{error}</p>
            <button 
              onClick={() => loadNextLocation(token)}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 px-6 rounded-xl transition-colors shadow-[inset_0_2px_0_rgba(255,255,255,0.2)]"
            >
              TRY AGAIN
            </button>
          </div>
        </div>
      )}

      {/* Game HUD (Playing & Result States) */}
      {hasStarted && !isGameOver && !isLoading && !error && (
        <>
          {/* Top HUD */}
          <div className="relative z-10 p-6 flex flex-wrap justify-between items-start pointer-events-none gap-4">
            <div className="flex gap-4 pointer-events-auto">
              <div className="bg-slate-900/80 backdrop-blur-md px-6 py-3 rounded-xl border border-white/10 shadow-2xl">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Current Round</p>
                <p className="text-2xl font-black">{String(round).padStart(2, '0')} <span className="text-slate-600">/ 05</span></p>
              </div>
              <div className="bg-slate-900/80 backdrop-blur-md px-6 py-3 rounded-xl border border-white/10 shadow-2xl">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Total Score</p>
                <p className="text-2xl font-black text-emerald-400">{totalScore.toLocaleString()}</p>
              </div>
            </div>

            {/* Game Controls */}
            {!isRoundOver && (
              <div className="flex gap-3 pointer-events-auto">
                <button
                  onClick={() => setIsPaused(true)}
                  className="bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md px-6 py-3 rounded-xl border border-white/10 shadow-2xl transition-all"
                >
                  <p className="text-sm font-bold tracking-widest text-white uppercase">Pause</p>
                </button>
              </div>
            )}
          </div>

          {/* Minimap Widget */}
          <div className={`absolute z-30 transition-all duration-700 ease-in-out ${isRoundOver ? 'inset-x-0 bottom-auto top-1/2 -translate-y-1/2 mx-auto w-[90vw] h-[70vh] md:w-[80vw] md:h-[80vh]' : 'bottom-6 right-6'} pointer-events-auto flex flex-col items-end gap-3`}>
            
            <div className={`w-full h-full transition-all ${isRoundOver ? 'shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-3xl overflow-hidden ring-4 ring-white/10 relative pb-[200px] md:pb-[100px]' : ''}`}>
              <GuessMap 
                onGuess={handleGuess}
                actualLocation={currentLocation ? {lat: currentLocation.lat, lng: currentLocation.lng} : null}
                guessedLocation={guessedLocation}
                isRoundOver={isRoundOver}
                isExpanded={isRoundOver || isMapExpanded}
                onHover={setIsMapExpanded}
              />
              
              {/* Game Result Footer Overlay inside the expanded map */}
              {isRoundOver && roundScore && (
                <div className="absolute bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-white/10 p-6 flex flex-col md:flex-row items-center justify-between gap-6 z-[1000]">
                  <div className="flex flex-col items-center md:items-start text-center md:text-left w-full md:w-auto">
                     <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">
                       Round {round} Completed
                     </p>
                     
                     {locationName ? (
                       <div className="flex flex-col md:items-start items-center gap-1 mb-2">
                         <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
                           <MapPin className="w-6 h-6 text-red-500 shrink-0" />
                           {locationName}
                         </h2>
                         <p className="text-2xl font-black text-emerald-400 drop-shadow-sm">
                           {roundScore.score} points
                         </p>
                       </div>
                     ) : (
                       <p className="text-4xl font-black text-emerald-400 drop-shadow-sm mb-2">
                         {roundScore.score} points
                       </p>
                     )}
                     
                     <p className="text-slate-300 font-mono text-base font-medium opacity-90 mt-1 flex items-center justify-center md:justify-start gap-2">
                       <Navigation className="w-4 h-4 text-sky-400 shrink-0" />
                       Your guess was {roundScore.distance < 1000 
                         ? `${Math.round(roundScore.distance)} meters` 
                         : `${(roundScore.distance / 1000).toFixed(1)} kilometers`} away!
                     </p>
                  </div>
                  <button 
                    onClick={nextRound}
                    className="w-full md:w-auto px-10 py-5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-black text-lg tracking-widest uppercase shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-transform hover:scale-[1.02] active:scale-95 whitespace-nowrap"
                  >
                    {round < MAX_ROUNDS ? "NEXT ROUND" : "VIEW FINAL SCORE"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Left Navigation hint (Aesthetic/Functional) */}
          <div className="absolute bottom-6 left-6 z-10 flex flex-col gap-3 pointer-events-none hidden md:flex">
             <button title="Click to Move, Drag to Look" className="w-12 h-12 bg-slate-900/80 backdrop-blur-md rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-slate-900 transition-all pointer-events-auto shadow-lg cursor-help">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-3 3m0 0l-3-3m3 3V8m0-4c-4.418 0-8 3.582-8 8s3.582 8 8 8 8-3.582 8-8-8-8-8-8z"></path></svg>
             </button>
          </div>

          {/* Pause Menu Overlay */}
          {isPaused && (
            <div className="absolute inset-0 z-[2000] bg-slate-950/80 backdrop-blur-xl flex flex-col items-center justify-center pointer-events-auto">
              <h2 className="text-5xl font-game text-white mb-8 tracking-widest drop-shadow-md">PAUSED</h2>
              
              <div className="flex flex-col gap-4 w-full max-w-xs">
                <button
                  onClick={() => setIsPaused(false)}
                  className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-black text-lg tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] border-b-4 border-emerald-700 active:translate-y-1 active:border-b-0"
                >
                  RESUME
                </button>
                <button
                  onClick={() => {
                    setIsPaused(false);
                    setHasStarted(false);
                  }}
                  className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-lg tracking-widest rounded-xl transition-all shadow-lg border-b-4 border-slate-900 active:translate-y-1 active:border-b-0"
                >
                  HOME PAGE
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* End Game View */}
      {isGameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 backdrop-blur-md z-50 animate-in fade-in">
          <div className="bg-slate-900/80 backdrop-blur-xl p-12 rounded-3xl border border-white/10 text-center max-w-md w-full shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <h2 className="text-4xl font-black tracking-tight mb-2 text-white">
              Game Over
            </h2>
            <p className="text-slate-400 font-bold mb-8 uppercase tracking-widest text-[10px]">
              Final Score
            </p>
            
            <div className="text-7xl font-black font-mono mb-8 text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              {totalScore.toLocaleString()}
            </div>
            
            <p className="text-slate-300 mb-8 border-t border-white/10 pt-8 font-medium">
               out of {(MAX_ROUNDS * 5000).toLocaleString()}<br/><span className="text-slate-500 text-sm mt-3 inline-block font-normal">
              {totalScore > 20000 ? "Amazing! You're a geography expert!" : 
               totalScore > 10000 ? "Good job! You know your way around." : 
               "Keep practicing! The world is vast."}</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-8 w-full">
              <button 
                onClick={() => {
                  setHasStarted(false); // Go back to start screen entirely
                }}
                className="flex-1 py-5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-lg tracking-widest transition-colors shadow-[inset_0_2px_0_rgba(255,255,255,0.05)] rounded-2xl border-b-4 border-slate-900"
              >
                HOME PAGE
              </button>
              <button 
                onClick={startGame}
                className="flex-1 py-5 bg-emerald-500 hover:bg-emerald-400 text-white font-black text-lg tracking-widest transition-colors flex items-center justify-center gap-3 shadow-[inset_0_2px_0_rgba(255,255,255,0.2)] rounded-2xl border-b-4 border-emerald-700"
              >
                PLAY AGAIN
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
