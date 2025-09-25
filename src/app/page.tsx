// app/page.tsx
import Link from "next/link";
import MagicBento from "@/components/MagicBento";

export default function Home(){
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-6">
      
      <Link href="/login" className="px-4 py-2 rounded-xl bg-blue-600 text-white">Ввести DeviceID</Link>
    </main>
  );
}

