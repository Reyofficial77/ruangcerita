import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { createHash } from "crypto";
import { auth } from "@/auth";
import { cookies } from "next/headers";

let ready: Promise<NeonQueryFunction<false, false>> | undefined;

async function init() {
  const url = process.env.CONTENT_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("CONTENT_DATABASE_URL belum diisi");
  const sql = neon(url);
  await sql`CREATE TABLE IF NOT EXISTS actors (n serial, owner text PRIMARY KEY)`;
  await sql`CREATE TABLE IF NOT EXISTS stories (id serial PRIMARY KEY, owner text NOT NULL, title text NOT NULL, content text NOT NULL, category text NOT NULL, private boolean NOT NULL, created timestamptz DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS comments (id serial PRIMARY KEY, story int REFERENCES stories ON DELETE CASCADE, owner text NOT NULL, content text NOT NULL, created timestamptz DEFAULT now())`;
  await sql`CREATE TABLE IF NOT EXISTS supports (story int REFERENCES stories ON DELETE CASCADE, owner text, PRIMARY KEY (story, owner))`;
  await sql`CREATE TABLE IF NOT EXISTS reports (story int REFERENCES stories ON DELETE CASCADE, owner text, reason text NOT NULL, created timestamptz DEFAULT now(), PRIMARY KEY (story, owner))`;
  return sql;
}

export function db() {
  return (ready ??= init().catch((e) => {
    ready = undefined;
    throw e;
  }));
}

const hash = (s: string) => createHash("sha256").update(s).digest("hex");

/** Identitas pembaca dari cookie; "" jika belum pernah menulis. */
export async function viewer() {
  const id = (await auth())?.user?.id;
  if (id) return hash(id);
  const token = (await cookies()).get("owner")?.value;
  return token ? hash(token) : "";
}

/** Untuk server action: buat cookie dan nomor @user bila belum ada. */
export async function actor() {
  const id = (await auth())?.user?.id;
  const jar = await cookies();
  let token = jar.get("owner")?.value;
  if (!id && !token) {
    token = crypto.randomUUID();
    jar.set("owner", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 31536000 });
  }
  const owner = hash(id ?? token!);
  const sql = await db();
  await sql`INSERT INTO actors (owner) VALUES (${owner}) ON CONFLICT DO NOTHING`;
  return owner;
}

export { categories } from "./categories";
