// messages: [{ id, name, text }]
// onSend(text) runs when a message is submitted.
export default function ChatPanel({ messages, onSend }) {
  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const text = new FormData(form).get('text').trim();
    if (!text) return;
    onSend(text);
    form.reset();
  }

  return (
    <aside className="flex h-64 flex-col border-t border-slate-700 md:h-auto md:w-80 md:border-t-0 md:border-l">
      <ul className="flex-1 space-y-2 overflow-y-auto p-4 text-sm">
        {messages.length === 0 && <li className="text-slate-400">No messages yet</li>}
        {messages.map((message) => (
          <li key={message.id} className="break-words">
            <strong>{message.name}:</strong> {message.text}
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="flex gap-2 p-4">
        <input
          name="text"
          aria-label="Message"
          placeholder="Message"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg bg-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button className="rounded-lg bg-blue-600 px-3 text-sm font-semibold hover:bg-blue-500">Send</button>
      </form>
    </aside>
  );
}
