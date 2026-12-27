import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getLocalStream } from '@/lib/media.js';
import { createPeer } from '@/lib/peer.js';

// Joins a room and keeps the camera, people and chat up to date.
export function useCall(room, name) {
  const socketRef = useRef(null);
  const [localStream, setLocalStream] = useState(null);
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [people, setPeople] = useState([]); // [{ id, name, stream, state }]
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('Starting camera…');
  const [mediaWarning, setMediaWarning] = useState('');

  useEffect(() => {
    const socket = io({ autoConnect: false });
    const peers = new Map(); // socket id -> WebRTC connection
    let stream = null;
    let stopped = false;
    socketRef.current = socket;

    function updatePerson(id, changes) {
      setPeople((list) => list.map((person) => (person.id === id ? { ...person, ...changes } : person)));
    }

    function addPerson({ id, name }) {
      const peer = createPeer({
        localStream: stream,
        onSignal: (signal) => socket.emit('signal', { to: id, ...signal }),
        onStream: (remoteStream) => updatePerson(id, { stream: remoteStream }),
        onState: (state) => updatePerson(id, { state }),
      });
      peers.set(id, peer);
      setPeople((list) => [...list, { id, name, stream: null, state: 'new' }]);
      return peer;
    }

    function removePerson(id) {
      peers.get(id)?.close();
      peers.delete(id);
      setPeople((list) => list.filter((person) => person.id !== id));
    }

    function removeEveryone() {
      peers.forEach((peer) => peer.close());
      peers.clear();
      setPeople([]);
    }

    // Log connection problems, except those caused by the person leaving.
    function run(id, peer, task) {
      task.catch((error) => {
        if (!stopped && peers.get(id) === peer) console.error('Call connection error', error);
      });
    }

    // Runs on the first connection and again after every reconnection.
    socket.on('connect', () => {
      removeEveryone();
      socket.emit('join', { room, name }, (result) => {
        if (stopped) return;
        if (result.error) {
          setStatus(result.error);
          socket.disconnect();
          return;
        }
        setStatus('');
        for (const person of result.peers) {
          const peer = addPerson(person);
          run(person.id, peer, peer.call());
        }
      });
    });
    socket.on('disconnect', (reason) => {
      if (reason !== 'io client disconnect') setStatus('Connection lost. Reconnecting…');
    });
    socket.on('connect_error', () => setStatus('Cannot reach the server. Retrying…'));
    socket.on('peer-joined', addPerson);
    socket.on('peer-left', removePerson);
    socket.on('signal', ({ from, ...signal }) => {
      const peer = peers.get(from);
      if (peer) run(from, peer, peer.receive(signal));
    });
    socket.on('chat', (message) => setMessages((list) => [...list, message]));

    getLocalStream().then((result) => {
      if (stopped) {
        result?.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = result;
      const hasMic = Boolean(stream?.getAudioTracks().length);
      const hasCam = Boolean(stream?.getVideoTracks().length);
      setLocalStream(stream);
      setMicOn(hasMic);
      setCamOn(hasCam);
      if (!hasMic || !hasCam) {
        const missing = [!hasCam && 'camera', !hasMic && 'microphone'].filter(Boolean).join(' or ');
        setMediaWarning(`No ${missing} available. Check your browser permissions.`);
      }
      setStatus('Connecting…');
      socket.connect();
    });

    return () => {
      stopped = true;
      socket.disconnect();
      peers.forEach((peer) => peer.close());
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [room, name]);

  function toggle(tracks, isOn, setOn) {
    if (!tracks?.length) return;
    tracks.forEach((track) => {
      track.enabled = !isOn;
    });
    setOn(!isOn);
  }

  return {
    localStream,
    people,
    messages,
    notice: status || mediaWarning,
    micOn,
    camOn,
    toggleMic: () => toggle(localStream?.getAudioTracks(), micOn, setMicOn),
    toggleCam: () => toggle(localStream?.getVideoTracks(), camOn, setCamOn),
    sendMessage: (text) => socketRef.current?.emit('chat', text),
  };
}
