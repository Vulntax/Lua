import { cert,getApps,initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
function adminApp(){
 if(getApps().length)return getApps()[0];
 const projectId=process.env.FIREBASE_PROJECT_ID, clientEmail=process.env.FIREBASE_CLIENT_EMAIL;
 const privateKey=process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n");
 if(!projectId||!clientEmail||!privateKey)throw new Error("Firebase Admin env belum lengkap.");
 return initializeApp({credential:cert({projectId,clientEmail,privateKey})});
}
export async function verifyFirebaseToken(req){
 const h=req.headers.get("authorization")||"";
 if(!h.startsWith("Bearer "))throw new Error("Silakan login terlebih dahulu.");
 return getAuth(adminApp()).verifyIdToken(h.slice(7));
}
