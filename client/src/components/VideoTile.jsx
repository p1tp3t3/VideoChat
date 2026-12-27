import { useEffect, useRef } from 'react';

// stream: a MediaStream, or null to show only the name.
// muted: set this on your own tile so you don't hear yourself.
export default function VideoTile({ stream, name, muted = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    videoRef.current.srcObject = stream ?? null;
  }, [stream]);

  return (
    <div className="relative min-h-48 overflow-hidden rounded-xl bg-slate-800">
      <video ref={videoRef} autoPlay playsInline muted={muted} className="absolute inset-0 h-full w-full object-cover" />
      <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-sm">{name}</span>
    </div>
  );
}
