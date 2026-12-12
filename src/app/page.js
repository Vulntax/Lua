"use client";
import {useEffect,useRef,useState} from "react";
import {onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signInWithPopup,signOut} from "firebase/auth";
import {addDoc,collection,deleteDoc,doc,getDocs,onSnapshot,orderBy,query,serverTimestamp,updateDoc} from "firebase/firestore";
import {getDownloadURL,ref,uploadBytes} from "firebase/storage";
import {auth,db,googleProvider,storage} from "@/lib/firebase";
import {Bot,Menu,Plus,LogOut,Send,ImagePlus,MessageSquare,Trash2,LoaderCircle,X,Paperclip} from "lucide-react";

export default function Home(){
 const [user,setUser]=useState(undefined),[mode,setMode]=useState("login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState("");
 const [chats,setChats]=useState([]),[active,setActive]=useState(""),[messages,setMessages]=useState([]),[text,setText]=useState(""),[file,setFile]=useState(null),[busy,setBusy]=useState(false),[sidebar,setSidebar]=useState(true),[notice,setNotice]=useState("");
 const inputFile=useRef(null),bottom=useRef(null);
 useEffect(()=>onAuthStateChanged(auth,setUser),[]);
 useEffect(()=>{if(!user){setChats([]);setActive("");return}
  return onSnapshot(query(collection(db,"users",user.uid,"chats"),orderBy("updatedAt","desc")),s=>setChats(s.docs.map(d=>({id:d.id,...d.data()}))));
 },[user]);
 useEffect(()=>{if(!user||!active){setMessages([]);return}
  return onSnapshot(query(collection(db,"users",user.uid,"chats",active,"messages"),orderBy("createdAt","asc")),s=>setMessages(s.docs.map(d=>({id:d.id,...d.data()}))));
 },[user,active]);
 useEffect(()=>bottom.current?.scrollIntoView({behavior:"smooth"}),[messages,busy]);
 async function authSubmit(e){e.preventDefault();setError("");try{if(mode==="login")await signInWithEmailAndPassword(auth,email,password);else await createUserWithEmailAndPassword(auth,email,password)}catch(e){setError(e.message)}}
 async function google(){try{await signInWithPopup(auth,googleProvider)}catch(e){setError(e.message)}}
 async function newChat(){const d=await addDoc(collection(db,"users",user.uid,"chats"),{title:"Obrolan baru",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});setActive(d.id)}
 async function removeChat(id){if(!confirm("Hapus obrolan ini?"))return;const s=await getDocs(collection(db,"users",user.uid,"chats",id,"messages"));await Promise.all(s.docs.map(x=>deleteDoc(x.ref)));await deleteDoc(doc(db,"users",user.uid,"chats",id));if(active===id)setActive("")}
 async function send(e){e.preventDefault();if(!text.trim()&&!file||busy)return;setBusy(true);setNotice("");
  try{
   let id=active;if(!id){const d=await addDoc(collection(db,"users",user.uid,"chats"),{title:text.slice(0,48)||"Lampiran",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});id=d.id;setActive(id)}
   let attachment=null;if(file){const path=`users/${user.uid}/chats/${id}/${Date.now()}-${file.name.replace(/[^\\w.-]/g,"_")}`;const r=ref(storage,path);await uploadBytes(r,file);attachment={name:file.name,type:file.type,url:await getDownloadURL(r),path}}
   const prompt=text.trim();await addDoc(collection(db,"users",user.uid,"chats",id,"messages"),{role:"user",content:prompt,attachment,createdAt:serverTimestamp()});
   await updateDoc(doc(db,"users",user.uid,"chats",id),{title:prompt.slice(0,48)||file.name,updatedAt:serverTimestamp()});
   setText("");setFile(null);
   const token=await user.getIdToken(),res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({prompt,attachment})}),data=await res.json();
   if(!res.ok)throw new Error(data.error||"Permintaan gagal");
   await addDoc(collection(db,"users",user.uid,"chats",id,"messages"),{role:"assistant",content:data.answer,providers:data.providers,createdAt:serverTimestamp()});
   await updateDoc(doc(db,"users",user.uid,"chats",id),{updatedAt:serverTimestamp()});
  }catch(e){setNotice(e.message)}finally{setBusy(false)}
 }
 if(user===undefined)return <div className="center">Memuat NEXUS AI...</div>;
 if(!user)return <main className="auth"><section className="authbox"><div className="logo"><Bot size={30}/></div><h1>NEXUS AI</h1><p>Multi-AI Intelligence</p><form onSubmit={authSubmit}><input type="email" placeholder="Email" required value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" placeholder="Password (minimal 6 karakter)" minLength="6" required value={password} onChange={e=>setPassword(e.target.value)}/><button className="primary">{mode==="login"?"Login":"Daftar"}</button></form><button className="secondary" onClick={google}>Lanjutkan dengan Google</button>{error&&<p className="error">{error}</p>}<p>{mode==="login"?"Belum punya akun?":"Sudah punya akun?"} <button className="textbutton" onClick={()=>setMode(mode==="login"?"register":"login")}>{mode==="login"?"Daftar":"Login"}</button></p></section></main>;
 return <main className="layout">{sidebar&&<aside><div className="sidehead"><b><Bot/> NEXUS AI</b><button onClick={()=>setSidebar(false)}><X/></button></div><button className="new" onClick={newChat}><Plus/> Obrolan Baru</button><small>RIWAYAT CHAT</small><div className="history">{chats.map(c=><div className="chatrow" key={c.id}><button className="chatname" onClick={()=>setActive(c.id)}><MessageSquare size={15}/>{c.title||"Obrolan baru"}</button><button onClick={()=>removeChat(c.id)} title="Hapus"><Trash2 size={14}/></button></div>)}</div><div className="account"><span>{(user.email||"U")[0].toUpperCase()}</span><label>{user.email}</label><button onClick={()=>signOut(auth)} title="Logout"><LogOut/></button></div></aside>}
 <section className="main"><header><button onClick={()=>setSidebar(!sidebar)}><Menu/></button><b>NEXUS AI</b><i/> <small>Multi-AI</small></header><div className="messages">{!messages.length&&<div className="welcome"><div className="logo"><Bot size={32}/></div><h2>Apa yang bisa saya bantu?</h2><p>Kirim pertanyaan untuk memulai.</p></div>}{messages.map(m=><article key={m.id}><b>{m.role==="assistant"?"NEXUS AI":"Kamu"}</b><p>{m.content}</p>{m.attachment&&<a href={m.attachment.url} target="_blank" rel="noreferrer"><Paperclip size={14}/> {m.attachment.name}</a>}</article>)}{busy&&<p className="muted"><LoaderCircle className="spin"/> Sedang menganalisis dan mencari jawaban...</p>}<div ref={bottom}/></div>{notice&&<div className="notice">{notice}<button onClick={()=>setNotice("")}>Tutup</button></div>}<form className="composer" onSubmit={send}>{file&&<p className="filetag">{file.name} <button type="button" onClick={()=>setFile(null)}>×</button></p>}<textarea rows="2" placeholder="Kirim pesan ke NEXUS AI..." value={text} onChange={e=>setText(e.target.value)}/><div className="composefoot"><button type="button" onClick={()=>inputFile.current?.click()} title="Lampirkan file"><ImagePlus/></button><input hidden ref={inputFile} type="file" accept="image/*,.pdf,.txt" onChange={e=>setFile(e.target.files?.[0]||null)}/><small>Login aktif · Riwayat tersimpan</small><button className="send" disabled={busy||(!text.trim()&&!file)}><Send/></button></div></form><footer>AI dapat membuat kesalahan. Periksa informasi penting.</footer></section></main>
}
