import StoryForm from "@/components/StoryForm";
import { createStory } from "@/lib/actions";

export const metadata = { title: "Tulis Cerita" };

export default function Page() {
  return (
    <div className="mx-auto max-w-[640px] space-y-6">
      <h1 className="text-2xl font-bold">Tulis Cerita</h1>
      <p className="text-text-muted">Jangan cantumkan nama asli, alamat, atau nomor telepon.</p>
      <StoryForm action={createStory} label="Kirim Cerita" />
    </div>
  );
}
