import { useEffect, useRef } from 'react';
import { Viewer } from 'mapillary-js';
import 'mapillary-js/dist/mapillary.css';

interface MapillaryViewerProps {
  imageId: string;
  accessToken: string;
  onPositionChanged?: (lat: number, lng: number) => void;
}

export default function MapillaryViewer({ imageId, accessToken, onPositionChanged }: MapillaryViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const onPositionChangedRef = useRef(onPositionChanged);
  const lastImageIdRef = useRef(imageId);

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const msg = (event.reason && event.reason.message) ? event.reason.message : String(event.reason);
      if (
        msg.includes('deactivate cover') ||
        msg.includes('viewer removed') ||
        msg.includes('subsequent request') ||
        msg.includes('node destroyed')
      ) {
        event.preventDefault();
      }
    };
    
    // Also suppress direct console.error logs from Mapillary
    const originalConsoleError = console.error;
    console.error = (...args: any[]) => {
      if (args.length > 0 && typeof args[0] === 'string') {
        const msg = args[0];
        if (
          msg.includes('deactivate cover') ||
          msg.includes('viewer removed') ||
          msg.includes('subsequent request') ||
          msg.includes('node destroyed')
        ) {
          return; // Ignore these expected Mapillary unmount errors
        }
      }
      originalConsoleError.apply(console, args);
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      console.error = originalConsoleError;
    };
  }, []);

  useEffect(() => {
    onPositionChangedRef.current = onPositionChanged;
  }, [onPositionChanged]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!viewerRef.current) {
      viewerRef.current = new Viewer({
        accessToken,
        container: containerRef.current,
        imageId,
        component: {
          cover: false,
          direction: true,
          sequence: true,
          keyboard: true,
          zoom: true,
        }
      });

      // Mapillary v4 Event firing
      viewerRef.current.on('image', (event: any) => {
        // We use a ref to always call the latest onPositionChanged callback without adding it to the dependency array
        if (event && event.image && event.image.lngLat && onPositionChangedRef.current) {
          onPositionChangedRef.current(event.image.lngLat.lat, event.image.lngLat.lng);
        }
      });
      
      const observer = new ResizeObserver(() => {
        if (viewerRef.current) {
          viewerRef.current.resize();
        }
      });
      observer.observe(containerRef.current);
      
      // Attach the observer to a property on the ref so we can clean it up later if needed,
      // or just trust it's cleaned up when the DOM element is destroyed.
      (viewerRef as any)._observer = observer;

    } else {
      // Only move if the imageId actually changed from the prop (e.g. new round)
      if (lastImageIdRef.current !== imageId) {
        lastImageIdRef.current = imageId;
        viewerRef.current.moveTo(imageId).catch((err: any) => {
          const msg = (err && err.message) ? err.message : String(err);
          if (
            msg.includes('deactivate cover') ||
            msg.includes('viewer removed') ||
            msg.includes('subsequent request') ||
            msg.includes('node destroyed')
          ) {
            return; // Expected during rapid navigation or unmount
          }
          console.warn('Failed to move viewer to imageId:', imageId, err);
        });
      }
    }

    return () => {
      // the viewer is kept alive but cleaned up on full unmount
    };
  }, [imageId, accessToken]); // remove onPositionChanged from dep array

  // Clean up on unmount completely
  useEffect(() => {
    return () => {
      if (viewerRef.current) {
        if ((viewerRef as any)._observer) {
           (viewerRef as any)._observer.disconnect();
        }
        viewerRef.current.remove();
        viewerRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full mapillary-container" />
      {/* Removed custom overlay controls because Mapillary has native UI that works better and smoother. */}
    </div>
  );
}
