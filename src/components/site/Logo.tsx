import { Link } from "@tanstack/react-router";
import logo from "@/assets/rexolve-logo.png.asset.json";

export function Logo({ className = "h-7" }: { className?: string }) {
  return (
    <Link to="/" aria-label="Rexolve Agency home" className="inline-flex shrink-0 items-center">
      <img src={logo.url} alt="rexolve" width={741} height={206} className={`${className} w-auto`} />
    </Link>
  );
}
