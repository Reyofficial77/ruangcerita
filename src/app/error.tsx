"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Ada yang gagal.</h1>
      <p>Periksa isian atau coba lagi sebentar lagi.</p>
      <button className="btn btn-primary" onClick={reset}>Coba Lagi</button>
    </div>
  );
}
