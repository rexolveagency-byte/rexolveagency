import { CheckCircle2 } from "lucide-react";

export function SuccessPanel({ title, text, onReset }: { title: string; text: string; onReset: () => void }) {
  return (
    <div role="status" className="glass rounded-3xl p-10 text-center">
      <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />
      <h2 className="mt-5 text-3xl font-semibold">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-muted-foreground">{text}</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 rounded-full border border-input px-5 py-2.5 text-sm hover:bg-accent"
      >
        Send another
      </button>
    </div>
  );
}
