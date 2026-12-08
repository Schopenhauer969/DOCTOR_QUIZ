export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-[10%] -top-[15%] h-[55vmax] w-[55vmax] rounded-full bg-violet-600/25 blur-[110px] animate-float1 dark:bg-violet-600/30" />
      <div className="absolute -right-[12%] top-[10%] h-[48vmax] w-[48vmax] rounded-full bg-teal-400/20 blur-[110px] animate-float2 dark:bg-teal-400/15" />
      <div className="absolute bottom-[-20%] left-[25%] h-[50vmax] w-[50vmax] rounded-full bg-fuchsia-500/15 blur-[120px] animate-float1 dark:bg-fuchsia-500/15" />
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(rgb(var(--line) / 0.10) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "radial-gradient(ellipse at 50% 30%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 30%, black 20%, transparent 75%)",
        }}
      />
    </div>
  );
}
