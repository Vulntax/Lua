import {NextResponse} from "next/server";
import {verifyFirebaseToken} from "@/lib/server-auth";
export const runtime="nodejs";
export const maxDuration=60;
import {AI_PROVIDERS} from "@/lib/ai-providers";
const providers=AI_PROVIDERS.map(p=>({name:p.name,url:p.endpoint,param:p.parameter}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function extract(x){
 if(typeof x==="string")return x;
 if(!x||typeof x!=="object")return "";
 for(const k of ["answer","response","result","message","text","content","data"]){
  if(typeof x[k]==="string"&&x[k].trim())return x[k].trim();
  if(x[k]&&typeof x[k]==="object"){const v=extract(x[k]);if(v)return v;}
 }
 return "";
}
async function ask(p,prompt){
 const u=new URL(p.url);u.searchParams.set(p.param,prompt);
 const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
 try{
  const r=await fetch(u,{signal:c.signal,cache:"no-store"});
  const raw=await r.text();if(!r.ok)throw new Error("HTTP "+r.status);
  let data;try{data=JSON.parse(raw)}catch{data=raw}
  const answer=extract(data);if(!answer)throw new Error("Format respons tidak dikenali");
  return {name:p.name,answer};
 }finally{clearTimeout(t)}
}
function score(a,p){const words=p.toLowerCase().split(/\s+/).filter(x=>x.length>3);const overlap=words.length?words.filter(w=>a.toLowerCase().includes(w)).length/words.length:0;return Math.min(a.length,4000)/4000+overlap*.5+(a.length>100?.15:0)}
export async function POST(req){
 try{
  await verifyFirebaseToken(req);
  const body=await req.json(),prompt=typeof body.prompt==="string"?body.prompt.trim():"";
  if(!prompt)return NextResponse.json({error:"Prompt kosong."},{status:400});
  if(prompt.length>8000)return NextResponse.json({error:"Prompt maksimal 8.000 karakter."},{status:413});
  if(body.attachment)return NextResponse.json({error:"File tersimpan di Storage, tetapi endpoint yang diberikan belum menyediakan format input gambar/dokumen. Analisis lampiran belum aktif."},{status:422});
  const ok=[],failed=[];
  for(const p of providers){try{ok.push(await ask(p,prompt))}catch(e){failed.push({provider:p.name,error:e.message})}await wait(900)}
  if(!ok.length)return NextResponse.json({error:"Semua provider gagal.",failed},{status:502});
  ok.sort((a,b)=>score(b.answer,prompt)-score(a.answer,prompt));
  return NextResponse.json({answer:ok[0].answer,providers:ok.map(x=>x.name),failed,tokenUsage:null,tokenUsageNote:"Provider belum memberikan data token terverifikasi."});
 }catch(e){return NextResponse.json({error:e.message||"Server error"},{status:e.message?.includes("login")?401:500})}
}
