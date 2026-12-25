import { Compass, MapPinOff } from "lucide-react";
import Link from "next/link";

export default function SharedTripNotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#070b14] px-4 text-center text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/3 top-1/4 h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <div className="relative max-w-md rounded-2xl border border-white/10 bg-slate-900/65 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30">
          <MapPinOff className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-white">Itinerary not found</h1>
        <p className="mt-2 text-sm text-slate-400">
          This shared trip link may be invalid or may have been deleted by its
          owner.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/20 transition hover:brightness-110"
        >
          <Compass className="h-4 w-4" />
          Plan a New Trip
        </Link>
      </div>
    </div>
  );
}
