import type { ReactNode } from "react";

export function Window({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`glass overflow-hidden rounded-2xl shadow-[var(--shadow-panel)] ${className}`} aria-hidden>
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="ml-3 truncate text-[11px] font-medium text-muted-foreground">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function Bar({ w, tone = "primary" }: { w: number; tone?: "primary" | "muted" | "success" }) {
  const c = tone === "primary" ? "bg-primary" : tone === "success" ? "bg-success" : "bg-muted-foreground/40";
  return (
    <div className="h-1.5 w-full rounded-full bg-muted">
      <div className={`h-full rounded-full ${c}`} style={{ width: `${w}%` }} />
    </div>
  );
}

const CHART = [32, 48, 40, 62, 55, 74, 68, 86, 78, 92, 84, 96];

export function OverviewMock() {
  return (
    <Window title="operations / overview">
      <div className="grid grid-cols-3 gap-3">
        {[
          ["Open tasks", "24"],
          ["Processed", "1,284"],
          ["Automated", "68%"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-muted/60 p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</p>
            <p className="mt-1 font-display text-xl">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-28 items-end gap-1.5 rounded-xl bg-muted/40 p-3">
        {CHART.map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-sm bg-[image:var(--gradient-primary)]"
            style={{ height: `${h}%`, opacity: 0.45 + i * 0.045 }}
          />
        ))}
      </div>
    </Window>
  );
}

export function InventoryMock() {
  const rows: [string, number, "primary" | "muted" | "success"][] = [
    ["Product line A", 82, "success"],
    ["Product line B", 46, "primary"],
    ["Product line C", 14, "muted"],
    ["Product line D", 63, "success"],
  ];
  return (
    <Window title="inventory / stock levels">
      <ul className="space-y-3">
        {rows.map(([n, w, t]) => (
          <li key={n} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5">
            <span className="truncate text-xs">{n}</span>
            <span className="text-[11px] text-muted-foreground">{w}%</span>
            <div className="col-span-2">
              <Bar w={w} tone={t} />
            </div>
          </li>
        ))}
      </ul>
    </Window>
  );
}

export function OrdersMock() {
  const rows = [
    ["#1048", "Packed", "bg-primary/20 text-primary-glow"],
    ["#1047", "Shipped", "bg-success/15 text-success"],
    ["#1046", "New", "bg-muted text-muted-foreground"],
    ["#1045", "Shipped", "bg-success/15 text-success"],
  ];
  return (
    <Window title="orders / all channels">
      <ul className="divide-y divide-border">
        {rows.map(([id, s, c]) => (
          <li key={id} className="flex items-center justify-between py-2.5 text-xs">
            <span className="font-mono text-muted-foreground">{id}</span>
            <span className="h-1.5 w-20 rounded-full bg-muted sm:w-28" />
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${c}`}>{s}</span>
          </li>
        ))}
      </ul>
    </Window>
  );
}

export function StaffMock() {
  return (
    <Window title="team / workflows">
      <div className="grid grid-cols-3 gap-2">
        {["To do", "In progress", "Done"].map((col, ci) => (
          <div key={col} className="rounded-xl bg-muted/50 p-2">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">{col}</p>
            {Array.from({ length: 3 - ci + 1 }).map((_, i) => (
              <div key={i} className="mb-1.5 rounded-lg bg-card p-2">
                <div className="h-1.5 w-4/5 rounded-full bg-muted-foreground/30" />
                <div className="mt-1.5 flex items-center gap-1">
                  <span className={`size-3 rounded-full ${ci === 2 ? "bg-success/60" : "bg-primary/60"}`} />
                  <span className="h-1 w-1/2 rounded-full bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Window>
  );
}

export function BookingMock() {
  const booked = new Set([3, 4, 9, 11, 12, 17, 22, 23, 26]);
  return (
    <Window title="bookings / this month">
      <div className="grid grid-cols-7 gap-1.5">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="text-center text-[10px] text-muted-foreground">
            {d}
          </span>
        ))}
        {Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className={`flex aspect-square items-center justify-center rounded-md text-[10px] ${booked.has(i) ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground"}`}
          >
            {i + 1}
          </span>
        ))}
      </div>
    </Window>
  );
}

export function SaasMock() {
  return (
    <Window title="platform / workspace">
      <div className="grid grid-cols-[56px_1fr] gap-3">
        <div className="space-y-2 rounded-xl bg-muted/50 p-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={`h-6 rounded-md ${i === 1 ? "bg-primary/60" : "bg-muted"}`} />
          ))}
        </div>
        <div className="space-y-2">
          <div className="h-3 w-1/2 rounded-full bg-muted-foreground/30" />
          <div className="grid grid-cols-2 gap-2">
            <div className="h-16 rounded-xl bg-muted/60" />
            <div className="h-16 rounded-xl bg-[image:var(--gradient-primary)] opacity-70" />
          </div>
          <Bar w={72} />
          <Bar w={41} tone="muted" />
        </div>
      </div>
    </Window>
  );
}
