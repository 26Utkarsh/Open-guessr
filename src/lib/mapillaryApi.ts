import { getRandomRegion } from './locations';

export interface MapillaryImage {
  id: string;
  lat: number;
  lng: number;
}

export async function getRandomMapillaryImage(accessToken: string, playedIds: string[] = []): Promise<MapillaryImage | null> {
  // Try up to 20 times to find a region with images
  for (let attempt = 0; attempt < 20; attempt++) {
    const region = getRandomRegion();
    
    // We already handled offset and w logic in getRandomRegion in locations.ts, so we just use the bounds:
    const minLng = region.minLng;
    const maxLng = region.maxLng;
    const minLat = region.minLat;
    const maxLat = region.maxLat;

    const url = "https://graph.mapillary.com/images?fields=id,geometry&bbox=" + minLng + "," + minLat + "," + maxLng + "," + maxLat + "&limit=100&access_token=" + accessToken;
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500); // 1.5s timeout for fast failure
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
         if (response.status === 401 || response.status === 400) {
            const errData = await response.json().catch(() => null);
            if (errData?.error?.type === 'OAuthException' || response.status === 401) {
              throw new Error("Invalid Mapillary Access Token.");
            }
         }
         continue;
      }
      
      const data = await response.json();
      if (data && data.data && data.data.length > 0) {
        // Filter out played IDs
        const availableImages = data.data.filter((img: any) => !playedIds.includes(img.id));
        if (availableImages.length > 0) {
          const randomImage = availableImages[Math.floor(Math.random() * availableImages.length)];
          return {
            id: randomImage.id,
            lat: randomImage.geometry.coordinates[1],
            lng: randomImage.geometry.coordinates[0],
          };
        }
      }
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
         continue; // Just try again
      }
      if (e instanceof Error && e.message === "Invalid Mapillary Access Token.") {
         throw e; // Bubble up Auth errors
      }
    }
  }
  
  // Fallback to a known good location if random fails to find anything.
  // This ensures the game always progresses as long as the token isn't completely invalid.
  const fallbacks = [
    { id: "780299919518360", lat: 12.016335, lng: -61.761899 }, // Mapillary Example
    { id: "200783348321581", lat: 48.864, lng: 2.336 }, // Paris
    { id: "3451555618279174", lat: 48.862, lng: 2.337 }, // Paris alternate
    { id: "519534785740251", lat: 48.8643, lng: 2.3361 }, // Paris alternate
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}
