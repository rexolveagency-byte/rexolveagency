import { Link } from "@tanstack/react-router";

export function Logo({ className = "h-7" }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Rexolve Agency home"
      className={`inline-flex shrink-0 items-center gap-2 text-white ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 84 112"
        className="h-[1.45em] w-auto shrink-0"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M57.5 2.8c2.8-3.8 8.8-1.4 8.1 3.3L57.2 42h21.1c4.8 0 7.3 5.5 4.4 9.3L28.2 109c-3.4 4.4-10.4 1.3-8.9-4.1L30.5 67H5.2c-4.3 0-6.7-4.9-4.1-8.3L57.5 2.8Z" />
      </svg>
      <span className="font-sans text-[1.55em] font-medium leading-none tracking-[-0.055em]">
        rexolve
      </span>
    </Link>
  );
}
