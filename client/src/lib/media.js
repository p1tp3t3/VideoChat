// Ask for camera and mic. If one is missing or blocked, use whichever works.
// Returns null when neither is available.
export async function getLocalStream() {
  const options = [
    { video: true, audio: true },
    { video: false, audio: true },
    { video: true, audio: false },
  ];
  for (const constraints of options) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      console.warn('Could not open', constraints, error);
    }
  }
  return null;
}
