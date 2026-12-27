import { Route, Routes } from 'react-router';
import Home from '@/pages/Home.jsx';
import Room from '@/pages/Room.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/room/:roomId" element={<Room />} />
      <Route path="*" element={<p className="p-6">Page not found</p>} />
    </Routes>
  );
}
