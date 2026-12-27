const inputClass = 'mt-1 w-full rounded-lg bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500';

// onJoin({ name, room }) runs when the form is submitted.
export default function JoinForm({ room: defaultRoom, onJoin }) {
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = data.get('name').trim();
    const room = data.get('room').trim();
    if (name && room) onJoin({ name, room });
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-2xl bg-slate-800 p-6">
      <h1 className="text-2xl font-bold">Join a call</h1>
      <label className="block text-sm">
        Your name
        <input name="name" required className={inputClass} />
      </label>
      <label className="block text-sm">
        Room name
        <input name="room" defaultValue={defaultRoom} required className={inputClass} />
      </label>
      <button className="w-full rounded-lg bg-blue-600 py-2 font-semibold hover:bg-blue-500">Join</button>
    </form>
  );
}
