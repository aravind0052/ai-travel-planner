import { Compass, MapPinOff } from "lucide-react";
import Link from "next/link";

export default function SharedTripNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 text-center text-[#1A1A1A]">
      <div className="max-w-md rounded-3xl border border-[#E6E0D4] bg-white p-8 shadow-lg shadow-[#1A1A1A]/5">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBEEE9] text-[#C45C3E]">
          <MapPinOff className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-[#1A1A1A]">
          Itinerary not found
        </h1>
        <p className="mt-2 text-sm text-[#5C574E]">
          This shared trip link may be invalid or may have been deleted by its
          owner.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14614A]"
        >
          <Compass className="h-4 w-4" />
          Plan a New Trip
        </Link>
      </div>
    </div>
  );
}
