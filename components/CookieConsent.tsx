'use client';
import { useSyncExternalStore } from 'react';
function subscribe(callback:()=>void){window.addEventListener('vd-cookie-choice',callback);return()=>window.removeEventListener('vd-cookie-choice',callback)}
function getSnapshot(){return localStorage.getItem('vd-cookie-choice')===null}
function getServerSnapshot(){return false}
export function CookieConsent(){
 const visible=useSyncExternalStore(subscribe,getSnapshot,getServerSnapshot);
 if(!visible)return null;
 function choose(value:string){localStorage.setItem('vd-cookie-choice',value);window.dispatchEvent(new Event('vd-cookie-choice'))}
 return <aside role="dialog" aria-label="Cookie choices" style={{position:'fixed',bottom:16,left:16,zIndex:60,maxWidth:430,background:'#fffdf8',border:'1px solid #c9a227',boxShadow:'0 8px 32px #0002',padding:20}}><strong style={{fontFamily:'Georgia,serif',color:'#0b3d2e'}}>Your privacy matters</strong><p style={{fontSize:12,lineHeight:1.6,color:'#666'}}>We use essential cookies to keep the store working. You can choose whether to allow optional cookies.</p><div style={{display:'flex',gap:10}}><button className="button" onClick={()=>choose('accepted')}>ALLOW OPTIONAL</button><button className="button outline" onClick={()=>choose('essential')}>ESSENTIAL ONLY</button></div></aside>
}
