import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';

function ControlButton({ label, danger, onClick, children }) {
  const color = danger ? 'bg-red-600 hover:bg-red-500' : 'bg-slate-700 hover:bg-slate-600';
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`rounded-full p-3 ${color}`}>
      {children}
    </button>
  );
}

export default function CallControls({ micOn, camOn, onToggleMic, onToggleCam, onLeave }) {
  return (
    <footer className="flex justify-center gap-4 border-t border-slate-700 p-4">
      <ControlButton label={micOn ? 'Mute' : 'Unmute'} onClick={onToggleMic}>
        {micOn ? <Mic /> : <MicOff />}
      </ControlButton>
      <ControlButton label={camOn ? 'Turn camera off' : 'Turn camera on'} onClick={onToggleCam}>
        {camOn ? <Video /> : <VideoOff />}
      </ControlButton>
      <ControlButton label="Leave call" danger onClick={onLeave}>
        <PhoneOff />
      </ControlButton>
    </footer>
  );
}
