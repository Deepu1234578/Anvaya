
function Topbar() {
  return (
    <header className="fixed left-64 right-0 top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#080e16] px-6 md:px-8">

      <div>
        <p className="text-sm font-semibold text-white">
          India
        </p>
        <p className="text-[10px] tracking-wide text-slate-400">
          National Logistics Intelligence Platform
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 sm:flex">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <span className="text-[10px] font-medium text-cyan-300">
            ANVAYA PLATFORM
          </span>
        </div>

        <div className="flex items-center gap-3 border-l border-white/10 pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/10 text-sm font-semibold text-cyan-300">
            A
          </div>

          <div>
            <p className="text-sm font-medium text-white">
              Administrator
            </p>
            <p className="text-xs text-slate-400">
              Platform Workspace
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
