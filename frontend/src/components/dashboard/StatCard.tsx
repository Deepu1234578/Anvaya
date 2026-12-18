
interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: string;
}

function StatCard({
  title,
  value,
  description,
  icon,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0b141d] p-5 shadow-lg transition duration-300 hover:border-cyan-400/40 hover:bg-[#101d28]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {value}
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-xl text-cyan-300">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default StatCard;
