// STUN helps two browsers find each other across different networks.
// Some strict networks also need a TURN server added here.
const iceServers = [{ urls: 'stun:stun.l.google.com:19302' }];

// Create the WebRTC connection to one other person.
export function createPeer({ localStream, onSignal, onStream, onState }) {
  const pc = new RTCPeerConnection({ iceServers });

  localStream?.getTracks().forEach((track) => pc.addTrack(track, localStream));

  pc.onicecandidate = ({ candidate }) => {
    if (candidate) onSignal({ candidate });
  };
  pc.ontrack = ({ streams }) => onStream(streams[0]);
  pc.onconnectionstatechange = () => onState(pc.connectionState);

  async function sendDescription() {
    await pc.setLocalDescription(); // makes an offer or an answer, as needed
    onSignal({ description: pc.localDescription });
  }

  return {
    // The person who just joined calls everyone already in the room.
    async call() {
      // Without our own camera or mic, still ask to receive theirs.
      for (const kind of ['audio', 'video']) {
        const sending = localStream?.getTracks().some((track) => track.kind === kind);
        if (!sending) pc.addTransceiver(kind, { direction: 'recvonly' });
      }
      await sendDescription();
    },
    async receive({ description, candidate }) {
      if (description) {
        await pc.setRemoteDescription(description);
        if (description.type === 'offer') await sendDescription();
      } else if (candidate) {
        await pc.addIceCandidate(candidate);
      }
    },
    close() {
      pc.close();
    },
  };
}
