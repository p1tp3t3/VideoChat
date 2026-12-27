import { useLocation, useNavigate, useParams } from 'react-router';
import CallControls from '@/components/CallControls.jsx';
import ChatPanel from '@/components/ChatPanel.jsx';
import VideoGrid from '@/components/VideoGrid.jsx';
import VideoTile from '@/components/VideoTile.jsx';
import { useCall } from '@/hooks/useCall.js';
import Home from '@/pages/Home.jsx';

export default function Room() {
  const { roomId } = useParams();
  const { state } = useLocation();

  // Opened from a shared link: ask for a name first.
  if (!state?.name) return <Home room={roomId} />;
  return <Call key={roomId} room={roomId} name={state.name} />;
}

function personLabel({ name, state }) {
  if (state === 'connected') return name;
  return state === 'failed' ? `${name} (could not connect)` : `${name} (connecting…)`;
}

function Call({ room, name }) {
  const navigate = useNavigate();
  const call = useCall(room, name);

  return (
    <div className="flex h-screen flex-col bg-slate-900 text-white">
      <header className="border-b border-slate-700 px-4 py-3 font-semibold">Room: {room}</header>
      {call.notice && (
        <p role="status" className="bg-amber-500 px-4 py-2 text-sm text-black">
          {call.notice}
        </p>
      )}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <VideoGrid>
          <VideoTile stream={call.localStream} name={`${name} (you)`} muted />
          {call.people.map((person) => (
            <VideoTile key={person.id} stream={person.stream} name={personLabel(person)} />
          ))}
        </VideoGrid>
        <ChatPanel messages={call.messages} onSend={call.sendMessage} />
      </div>
      <CallControls
        micOn={call.micOn}
        camOn={call.camOn}
        onToggleMic={call.toggleMic}
        onToggleCam={call.toggleCam}
        onLeave={() => navigate('/')}
      />
    </div>
  );
}
