import { useNavigate } from 'react-router';
import JoinForm from '@/components/JoinForm.jsx';

export default function Home({ room }) {
  const navigate = useNavigate();

  function handleJoin({ name, room }) {
    navigate(`/room/${encodeURIComponent(room)}`, { state: { name } });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 p-4 text-white">
      <JoinForm room={room} onJoin={handleJoin} />
    </main>
  );
}
