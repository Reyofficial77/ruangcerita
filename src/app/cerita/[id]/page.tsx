import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import StoryForm, { field } from "@/components/StoryForm";
import ShareStoryButton from "@/components/ShareStoryButton";
import { addComment, deleteStory, reportStory, toggleSupport, updateStory } from "@/lib/actions";
import { db, viewer } from "@/lib/db";
type Props={params:Promise<{id:string}>;searchParams:Promise<{dilaporkan?:string}>};
async function getStoryId(params:Props["params"]){const id=Number((await params).id);return Number.isInteger(id)&&id>0&&id<=2147483647?id:null;}
const icon=(type:"heart"|"message"|"flag")=><svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{type==="heart"?<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>:type==="message"?<><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/></>:<><path d="M4 22V4"/><path d="M4 4c7-5 9 5 16 0v12c-7 5-9-5-16 0"/></>}</svg>;
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const id=await getStoryId(params);if(!id)return{title:"Cerita tidak ditemukan",robots:{index:false,follow:false}};
 const sql=await db(),[s]=await sql`SELECT title,content,private FROM stories WHERE id=${id}`;
 if(!s)return{title:"Cerita tidak ditemukan",robots:{index:false,follow:false}};if(s.private)return{title:"Cerita privat",robots:{index:false,follow:false}};
 const description=String(s.content).replace(/\s+/g," ").slice(0,160),shareId=String(id).padStart(6,"0"),url=`/share/${shareId}`;
 return{title:s.title,description,alternates:{canonical:url},openGraph:{type:"article",title:s.title,description,url,siteName:"RuangCerita"},twitter:{card:"summary",title:s.title,description}};
}
export default async function Page({params,searchParams}:Props){
 const id=await getStoryId(params);if(!id)notFound();const me=await viewer(),sql=await db();
 const [s]=await sql`SELECT s.*,a.n FROM stories s JOIN actors a ON a.owner=s.owner WHERE s.id=${id} AND (NOT s.private OR s.owner=${me})`;
 if(!s)notFound();const comments=await sql`SELECT c.id,c.content,a.n FROM comments c JOIN actors a ON a.owner=c.owner WHERE c.story=${id} ORDER BY c.id`;
 const [{total,mine}]=await sql`SELECT count(*) AS total,count(*) FILTER (WHERE owner=${me}) AS mine FROM supports WHERE story=${id}`;
 const hidden=<input type="hidden" name="id" value={id}/>,story={id,title:s.title,content:s.content,category:s.category,private:s.private};
 return <article className="mx-auto max-w-[680px] break-words">
  <div className="mb-5 flex items-center justify-between gap-3"><Link href="/cerita" className="text-sm font-semibold text-text-muted hover:text-accent">← Kembali ke Cerita</Link>{!s.private&&<ShareStoryButton storyId={id}/>}</div>
  <div className="mb-4 flex items-center gap-3 text-sm text-text-muted"><span className="grid h-10 w-10 place-items-center rounded-full bg-surface-muted text-xs font-bold text-accent" aria-hidden="true">RC</span><div><p className="font-semibold text-text">@user{s.n}</p><p>{s.category} · {s.private?"Privat":"Publik"}</p></div></div>
  <h1 className="text-2xl font-bold leading-tight tracking-tight">{s.title}</h1><p className="mt-5 whitespace-pre-wrap font-serif text-[18px] leading-[1.85]">{s.content}</p>
  <div className="my-6 flex items-center gap-3 border-y border-border py-3 text-text-muted">
   <form action={toggleSupport}>{hidden}<button className={`grid h-10 w-10 place-items-center rounded-full transition hover:bg-rose-500/10 hover:text-rose-500 ${Number(mine)?"text-rose-500":""}`} aria-label="Sukai cerita" aria-pressed={Number(mine)>0} title="Sukai cerita">{icon("heart")}</button></form>
   <a href="#komentar" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-surface-muted hover:text-accent" aria-label="Komentar" title="Komentar">{icon("message")}</a>
   {!s.private&&<ShareStoryButton storyId={id}/>}
   <details className="relative ml-auto"><summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-full transition hover:bg-surface-muted hover:text-danger" aria-label="Laporkan cerita" title="Laporkan cerita">{icon("flag")}</summary>
    <form action={reportStory} className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-border bg-surface p-3 shadow-xl">{hidden}<label className="block text-xs font-semibold text-text-muted">Alasan laporan<select name="reason" aria-label="Alasan laporan" className={`${field} mt-2`}>{["Ujaran Kebencian","Ancaman/Bahaya Diri","Spam","Lainnya"].map(r=><option key={r}>{r}</option>)}</select></label><button className="btn btn-secondary mt-3 w-full">Kirim laporan</button></form>
   </details>
  </div>
  {s.owner===me&&<div className="mb-8 space-y-3"><details><summary className="btn btn-secondary">Ubah cerita</summary><div className="mt-4"><StoryForm action={updateStory} story={story} label="Simpan"/></div></details><details><summary className="btn text-danger">Hapus cerita</summary><form action={deleteStory} className="mt-2">{hidden}<button className="btn border border-danger text-danger">Ya, hapus permanen</button></form></details></div>}
  <section id="komentar" className="mt-8 space-y-4 border-t border-border pt-6"><h2 className="text-xl font-semibold">Tanggapan</h2>{!comments.length&&<p className="text-text-muted">Belum ada tanggapan. Kamu bisa menjadi yang pertama hadir.</p>}{comments.map(c=><div key={c.id} className="flex gap-3 border-b border-border pb-4"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-bold text-accent" aria-hidden="true">RC</div><div className="min-w-0"><p className="text-sm font-semibold">@user{c.n}</p><p className="whitespace-pre-wrap font-serif">{c.content}</p></div></div>)}<form action={addComment} className="space-y-2" key={comments.length}>{hidden}<label className="block">Tulis tanggapan<textarea name="content" required maxLength={1500} rows={3} className={field}/></label><button className="btn btn-primary">Kirim tanggapan</button></form></section>
  {(await searchParams).dilaporkan&&<p role="status" className="mt-6 text-success">Laporan terkirim.</p>}
 </article>;
}
