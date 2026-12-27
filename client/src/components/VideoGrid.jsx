export default function VideoGrid({ children }) {
  return (
    <section className="grid flex-1 auto-rows-fr grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-3 overflow-auto p-4">
      {children}
    </section>
  );
}
