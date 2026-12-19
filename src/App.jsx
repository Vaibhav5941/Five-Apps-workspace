import {useState,useEffect,useCallback} from 'react';
import {Home as HomeI,Phone,FolderKanban,Users,Wallet,UserSearch,TrendingUp,Palette,Sun,Moon,Menu,X,Lock,RotateCcw} from 'lucide-react';
import {Ctx,Button,Alert,Boundary,Skeleton,Avatar} from './ui.jsx';
import {seed} from './data.js';
import {Home,Prep,Projects,Clients,Finance,Hiring,Sales} from './pages.jsx';
import Design from './design.jsx';
const NAV=[['Workspace',[['home','Home',HomeI],['prep','Before the call',Phone]]],['Modules',[['projects','Projects',FolderKanban],['clients','Clients',Users],['finance','Finance',Wallet],['hiring','Hiring',UserSearch],['sales','Sales',TrendingUp]]],['System',[['design','Design System',Palette]]]];
const RESTRICTED=['finance','hiring','sales'];
const PAGES={home:Home,projects:Projects,clients:Clients,finance:Finance,hiring:Hiring,sales:Sales,design:Design};
function useLS(k,init){const[v,s]=useState(()=>{try{const x=localStorage.getItem(k);return x?JSON.parse(x):init}catch{return init}});useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v]);return[v,s]}
const route=()=>{const[k='home',a]=location.hash.replace('#/','').split('/');return[k,a]};
export default function App(){
 const[db,setDb]=useLS('hb-db-v1',null);const[role,setRole]=useLS('hb-role','Administrator');const[theme,setTheme]=useLS('hb-theme','light');
 const[[k,arg],setR]=useState(route);const[open,setOpen]=useState(false);const[toast,setToast]=useState(null);const[ready,setReady]=useState(false);
 useEffect(()=>{if(!db)setDb(seed())},[db,setDb]);
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme]);
 useEffect(()=>{const f=()=>{setR(route());setOpen(false);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
 useEffect(()=>{const t=setTimeout(()=>setReady(true),350);return()=>clearTimeout(t)},[]);
 const go=useCallback(p=>{location.hash='/'+p},[]);
 const notify=useCallback(m=>{setToast(m);setTimeout(()=>setToast(null),2500)},[]);
 const act=useCallback((text,clientId)=>setDb(d=>({...d,activity:[{id:'x'+Date.now(),at:new Date().toISOString(),clientId,text},...d.activity]})),[setDb]);
 const admin=role==='Administrator';const me=admin?'Aarav Mehta':'Isha Kapoor';
 const blocked=!admin&&RESTRICTED.includes(k);
 const Page=k==='prep'?null:PAGES[k]||Home;
 return <Ctx.Provider value={{db,setDb,role,go,notify,act,me}}>
  <div className="min-h-screen">
   {open&&<div className="scrim" onClick={()=>setOpen(false)}/>}
   <aside className={`side ${open?'open':''}`} aria-label="Primary">
    <div className="flex items-center justify-between px-1 pb-4"><div className="flex items-center gap-2"><span className="avatar" style={{background:'var(--primary)',color:'var(--on-primary)',borderRadius:8}}><HomeI size={15}/></span><div><div className="font-bold leading-tight">Homebase</div><div className="small muted leading-tight">Five apps, one home</div></div></div><button className="menu-btn btn btn-ghost btn-sm" aria-label="Close menu" onClick={()=>setOpen(false)}><X size={16}/></button></div>
    <nav className="flex-1 space-y-4">{NAV.map(([g,items])=><div key={g}><div className="lbl px-2 mb-1">{g}</div>{items.map(([key,l,I])=>{const hide=!admin&&RESTRICTED.includes(key);return hide?null:<button key={key} className="nav" aria-current={k===key?'page':undefined} onClick={()=>go(key==='prep'?'prep/c1':key)}><I size={16}/>{l}</button>})}{g==='Modules'&&!admin&&<div className="flex gap-2 small muted px-2 pt-1"><Lock size={13} className="mt-0.5 shrink-0"/>Finance, Hiring and Sales are hidden for the Editor role.</div>}</div>)}</nav>
    <div className="space-y-3 pt-3 border-t" style={{borderColor:'var(--border)'}}>
     <div><div className="lbl mb-1">Viewing as</div><div className="seg" role="group" aria-label="Switch role">{['Administrator','Editor'].map(r=><button key={r} aria-pressed={role===r} onClick={()=>setRole(r)}>{r}</button>)}</div></div>
     <div className="flex items-center gap-2"><Avatar name={me}/><div className="flex-1 min-w-0"><div className="font-semibold truncate">{me}</div><div className="small muted">{role}</div></div>
      <button className="btn btn-ghost btn-sm" aria-label="Toggle theme" onClick={()=>setTheme(theme==='light'?'dark':'light')}>{theme==='light'?<Moon size={16}/>:<Sun size={16}/>}</button></div>
     <button className="btn btn-ghost btn-sm w-full" onClick={()=>{localStorage.removeItem('hb-db-v1');setDb(seed());notify('Demo data reset')}}><RotateCcw size={13}/>Reset demo data</button>
    </div>
   </aside>
   <div className="main">
    <header className="menu-btn flex items-center gap-2 p-3 sticky top-0 z-20" style={{background:'var(--surface)',borderBottom:'1px solid var(--border)'}}><button className="btn btn-sm" aria-label="Open menu" onClick={()=>setOpen(true)}><Menu size={16}/></button><b>Homebase</b><span className="small muted ml-auto">{role}</span></header>
    <main className="p-4 md:p-8 max-w-[1280px] mx-auto">
     {!db||!ready?<div className="space-y-3"><Skeleton h={40}/><Skeleton h={90}/><Skeleton h={260}/></div>
     :<Boundary k={k+arg+role}>{blocked?<div className="max-w-xl"><Alert tone="warning" title={`${k[0].toUpperCase()+k.slice(1)} is restricted for the Editor role`} action={<Button size="sm" onClick={()=>go('home')}>Back to Home</Button>}>Editors can open Projects and Clients only. Switch to Administrator in the sidebar to continue.</Alert></div>:k==='prep'?<Prep id={arg||'c1'}/>:<Page/>}</Boundary>}
    </main>
   </div>
   {toast&&<div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 card card-b" role="status" style={{padding:'10px 16px'}}>{toast}</div>}
  </div></Ctx.Provider>;
}
