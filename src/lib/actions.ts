"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { actor, db } from "./db";

function text(f: FormData, key: string, min: number, max: number) {
  const v = String(f.get(key) ?? "").replace(/\r\n/g, "\n").trim();
  if (v.length < min || v.length > max) throw new Error(`${key} harus ${min}-${max} karakter`);
  return v;
}
function story(f: FormData) {
  const category = String(f.get("category") ?? "").trim();
  if (!category || category.length > 40) throw new Error("Kategori harus diisi (maksimal 40 karakter)");
  const content = String(f.get("content") ?? "").replace(/\r\n/g, "\n").trim();
  if (!content) throw new Error("Cerita tidak boleh kosong");
  return { title: text(f, "title", 1, 120), content, category, private: f.get("visibility") === "private" };
}
/** Cerita privat hanya bisa disentuh pemiliknya. */
async function visible(f: FormData) {
  const id = Number(f.get("id"));
  const owner = await actor();
  const sql = await db();
  const [s] = await sql`SELECT id FROM stories WHERE id = ${id} AND (NOT private OR owner = ${owner})`;
  if (!s) throw new Error("Cerita tidak ditemukan");
  return { id, owner, sql };
}
export async function createStory(f: FormData) {
  const s = story(f);
  const owner = await actor();
  const sql = await db();
  const [row] = await sql`INSERT INTO stories (owner, title, content, category, private)
    VALUES (${owner}, ${s.title}, ${s.content}, ${s.category}, ${s.private}) RETURNING id`;
  redirect(`/cerita/${row.id}`);
}
export async function updateStory(f: FormData) {
  const s = story(f);
  const { id, owner, sql } = await visible(f);
  await sql`UPDATE stories SET title = ${s.title}, content = ${s.content}, category = ${s.category}, private = ${s.private}
    WHERE id = ${id} AND owner = ${owner}`;
  revalidatePath(`/cerita/${id}`);
}
export async function deleteStory(f: FormData) {
  const { id, owner, sql } = await visible(f);
  await sql`DELETE FROM stories WHERE id = ${id} AND owner = ${owner}`;
  redirect("/profil");
}
export async function addComment(f: FormData) {
  const content = text(f, "content", 1, 1500);
  const { id, owner, sql } = await visible(f);
  await sql`INSERT INTO comments (story, owner, content) VALUES (${id}, ${owner}, ${content})`;
  revalidatePath(`/cerita/${id}`);
}
export async function toggleSupport(f: FormData) {
  const { id, owner, sql } = await visible(f);
  const removed = await sql`DELETE FROM supports WHERE story = ${id} AND owner = ${owner} RETURNING story`;
  if (!removed.length) await sql`INSERT INTO supports VALUES (${id}, ${owner}) ON CONFLICT DO NOTHING`;
  revalidatePath(`/cerita/${id}`);
}
export async function reportStory(f: FormData) {
  const reason = text(f, "reason", 1, 40);
  const { id, owner, sql } = await visible(f);
  await sql`INSERT INTO reports (story, owner, reason) VALUES (${id}, ${owner}, ${reason}) ON CONFLICT DO NOTHING`;
  redirect(`/cerita/${id}?dilaporkan=1`);
}
