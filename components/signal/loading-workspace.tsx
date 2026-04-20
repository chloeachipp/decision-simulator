export function LoadingWorkspace() {
  return (
    <div className="mx-auto max-w-[1800px] px-4 py-4 sm:px-6 lg:px-8">
      <div className="studio-shell grid gap-6 xl:grid-cols-[minmax(0,272px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,272px)_minmax(0,1fr)_minmax(0,332px)]">
        <div className="min-w-0 space-y-4">
          <div className="panel h-[220px] animate-pulse rounded-[34px]" />
          <div className="panel h-[300px] animate-pulse rounded-[28px]" />
        </div>
        <div className="min-w-0 space-y-6">
          <div className="panel h-[260px] animate-pulse rounded-[38px]" />
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="panel h-[420px] animate-pulse rounded-[30px]" />
            <div className="panel h-[420px] animate-pulse rounded-[30px]" />
          </div>
          <div className="panel h-[360px] animate-pulse rounded-[30px]" />
        </div>
        <div className="min-w-0 space-y-4">
          <div className="panel h-[280px] animate-pulse rounded-[30px]" />
          <div className="panel h-[260px] animate-pulse rounded-[30px]" />
          <div className="panel h-[260px] animate-pulse rounded-[30px]" />
        </div>
      </div>
    </div>
  );
}
