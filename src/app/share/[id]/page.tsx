import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const raw = (await params).id;
  if (!/^\d{6}$/.test(raw)) notFound();
  const id = Number(raw), sql = await db();
  const [story] = await sql`SELECT id FROM stories WHERE id = ${id} AND private = false`;
  if (!story) notFound();
  redirect(`/cerita/${story.id}`);
}
