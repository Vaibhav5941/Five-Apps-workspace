import {useContext,useState} from 'react';
import {Phone,Mail,Lock,MessageSquare,Clock,Check,ShieldAlert,Plus,ArrowRight} from 'lucide-react';
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {Ctx,Button,Select,SearchBox,Tag,Card,Tabs,Empty,Alert,Table,Row,Progress,Avatar,Stat} from './ui.jsx';
import {TODAY,D,fmt,fd,ft,STAGES,HSTAGES} from './data.js';
const use=()=>useContext(Ctx);
const cn=(db,id)=>db.clients.find(c=>c.id===id)?.name||'New lead';
const un=(db,id)=>db.team.find(t=>t.id===id)?.name||id;
const by=(a,b)=>a.due>b.due?1:-1;
const Due=({d})=>d<TODAY?<Tag tone="danger">{`Overdue · ${fd(d)}`}</Tag>:d===TODAY?<Tag tone="warning">Today</Tag>:<Tag tone="neutral">{fd(d)}</Tag>;
const Head=({title,sub,children})=><div className="flex flex-wrap items-end justify-between gap-3 mb-5"><div><h1 className="h1">{title}</h1>{sub&&<p className="muted m-0 mt-1">{sub}</p>}</div><div className="flex gap-2 flex-wrap">{children}</div></div>;
const Filters=({children})=><div className="flex flex-wrap gap-2 mb-4 [&>*]:min-w-[140px] [&>span:first-child]:flex-1 [&>span:first-child]:min-w-[200px]">{children}</div>;
const Grid=({n=3,children,gap=4})=><div className={`grid gap-${gap} grid-cols-1 ${n===2?'lg:grid-cols-2':n===3?'md:grid-cols-2 xl:grid-cols-3':n===4?'sm:grid-cols-2 xl:grid-cols-4':'sm:grid-cols-3'}`}>{children}</div>;
const NoItems=({t})=><Empty icon={Check} title="All clear" text={t}/>;

export function Home(){
 const {db,setDb,role,go,notify,me}=use();const admin=role==='Administrator';
 const done=id=>{setDb(d=>({...d,tasks:d.tasks.map(t=>t.id===id?{...t,done:true}:t)}));notify('Task marked done')};
 const T=db.tasks.filter(t=>!t.done);const cid=pid=>db.pos.find(p=>p.id===pid)?.clientId;
 const wc=[...T.filter(t=>t.type==='client').map(t=>({k:t.id,task:t.id,lbl:'Received',cid:t.clientId,title:t.title,meta:t.kind,due:t.due,to:'prep/'+t.clientId})),
  ...db.projects.filter(p=>p.approval&&p.status!=='Completed').map(p=>({k:'a'+p.id,cid:p.clientId,title:p.approval,meta:'Pending approval',due:p.due,to:'prep/'+p.clientId}))];
 const wu=T.filter(t=>t.type==='us').map(t=>({k:t.id,task:t.id,lbl:'Done',cid:t.clientId,title:t.title,meta:`${t.kind} · ${un(db,t.who)}`,due:t.due,to:'prep/'+t.clientId}));
 const openOpps=db.opps.filter(o=>o.stage!=='Won');
 if(admin){
  wc.push(...db.invoices.filter(i=>i.status==='Overdue').map(i=>({k:i.id,cid:i.clientId,title:`${i.id} unpaid · ${fmt(i.amount)}`,meta:'Payment reminder',due:i.due,to:'finance'})),
   ...db.cands.filter(c=>c.decision).map(c=>({k:c.id,cid:cid(c.posId),title:`Decision on ${c.name}`,meta:'Hiring decision',due:c.due,to:'hiring'})));
  wu.push(...db.invoices.filter(i=>i.status==='Draft').map(i=>({k:i.id,cid:i.clientId,title:`Prepare ${i.id} · ${fmt(i.amount)}`,meta:'Invoice to send',due:i.due,to:'finance'})),
   ...db.cands.filter(c=>['Applied','Screening'].includes(c.stage)&&db.pos.find(p=>p.id===c.posId)?.status==='Open').map(c=>({k:c.id,cid:cid(c.posId),title:`Follow up with ${c.name}`,meta:'Hiring follow-up',due:c.due,to:'hiring'})),
   ...openOpps.filter(o=>['Not started','Drafting'].includes(o.proposal)).map(o=>({k:o.id,cid:o.clientId,title:`Proposal: ${o.name}`,meta:'Sales proposal to prepare',due:o.follow,to:'sales'})));
 }
 wc.sort(by);wu.sort(by);
 const overdue=T.filter(t=>t.due<TODAY).sort(by);
 const attn=db.projects.filter(p=>['At risk','Blocked'].includes(p.status));
 const out=db.invoices.filter(i=>['Pending','Overdue'].includes(i.status));
 const meet=[...db.clients.map(c=>({k:'m'+c.id,title:`Call with ${c.name}`,sub:c.next.t,due:c.next.d,to:'prep/'+c.id,kind:'Meeting'})),
  ...db.projects.filter(p=>p.status!=='Completed'&&p.due>=TODAY&&p.due<=D(14)).map(p=>({k:'d'+p.id,title:`${p.name} due`,sub:cn(db,p.clientId),due:p.due,to:'projects',kind:'Deadline'}))].sort(by).slice(0,7);
 const act=d=>d.map(i=>({...i,due:i.due}));
 const Items=({items,empty})=>items.length?items.slice(0,6).map(i=><Row key={i.k} title={i.title} sub={`${cn(db,i.cid)} · ${i.meta}`} onClick={()=>go(i.to)} right={<>{i.task&&<Button size="sm" onClick={e=>{e.stopPropagation();done(i.task)}}>{i.lbl}</Button>}<Due d={i.due}/></>}/>):<NoItems t={empty}/>;
 return <>
  <Head title={`Good ${new Date().getHours()<12?'morning':'afternoon'}, ${me.split(' ')[0]}`} sub={new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · what needs you today'}/>
  {!admin&&<div className="mb-4"><Alert tone="info" title="Editor view">Finance, Hiring and Sales items are hidden for your role. Switch to Administrator to see everything.</Alert></div>}
  <Grid n={4}><Stat label="Overdue tasks" value={overdue.length} sub="across all clients" tone={overdue.length?'danger':undefined}/><Stat label="Waiting on client" value={wc.length} sub="items blocked by a client reply"/><Stat label="Waiting on us" value={wu.length} sub="items only our team can move"/>
   {admin?<Stat label="Overdue payments" value={fmt(out.filter(i=>i.status==='Overdue').reduce((a,i)=>a+i.amount,0))} sub={`${out.filter(i=>i.status==='Overdue').length} invoices`} tone="danger"/>:<Stat label="Projects at risk" value={attn.length} sub="at risk or blocked" tone="warning"/>}</Grid>
  <div className="mt-4"><Grid n={2}>
   <Card accent="var(--warning)" pad={false} title="Waiting on client" action={<Tag tone="warning">Their move</Tag>}><Items items={wc} empty="No client replies pending."/></Card>
   <Card accent="var(--primary)" pad={false} title="Waiting on us" action={<Tag tone="primary">Our move</Tag>}><Items items={wu} empty="Nothing pending on our side."/></Card></Grid></div>
  <div className="mt-4"><Grid>
   <Card pad={false} title="Overdue tasks"><Items items={overdue.map(t=>({k:t.id,task:t.id,lbl:t.type==='us'?'Done':'Received',cid:t.clientId,title:t.title,meta:t.type==='us'?'Internal':'Client',due:t.due,to:'prep/'+t.clientId}))} empty="No overdue tasks."/></Card>
   <Card pad={false} title="Projects requiring attention" action={<Button size="sm" variant="ghost" onClick={()=>go('projects')}>All projects</Button>}>{attn.length?attn.map(p=><Row key={p.id} title={p.name} sub={`${cn(db,p.clientId)} · ${p.blocked||'Due '+fd(p.due)}`} onClick={()=>go('prep/'+p.clientId)} right={<Tag>{p.status}</Tag>}/>):<NoItems t="All projects on track."/>}</Card>
   <Card pad={false} title="Upcoming deadlines and meetings">{meet.map(m=><Row key={m.k} title={m.title} sub={`${m.kind} · ${m.sub}`} onClick={()=>go(m.to)} right={<Due d={m.due}/>}/>)}</Card></Grid></div>
  {admin&&<div className="mt-4"><Grid>
   <Card pad={false} title="Outstanding invoices" action={<Button size="sm" variant="ghost" onClick={()=>go('finance')}>Finance</Button>}><div className="card-b muted small">Total outstanding <b style={{color:'var(--text)'}}>{fmt(out.reduce((a,i)=>a+i.amount,0))}</b></div>{out.sort((a,b)=>a.due>b.due?1:-1).slice(0,4).map(i=><Row key={i.id} title={`${i.id} · ${fmt(i.amount)}`} sub={cn(db,i.clientId)} onClick={()=>go('finance')} right={<Tag>{i.status}</Tag>}/>)}</Card>
   <Card pad={false} title="Hiring pipeline updates" action={<Button size="sm" variant="ghost" onClick={()=>go('hiring')}>Hiring</Button>}>{db.cands.filter(c=>['Interview','Offer'].includes(c.stage)).map(c=><Row key={c.id} title={c.name} sub={`${db.pos.find(p=>p.id===c.posId)?.title} · ${c.interview.split(' · ')[0]}`} onClick={()=>go('hiring')} right={<Tag>{c.stage}</Tag>}/>)}</Card>
   <Card pad={false} title="Sales needing action" action={<Button size="sm" variant="ghost" onClick={()=>go('sales')}>Sales</Button>}>{openOpps.filter(o=>o.follow<=D(2)).sort((a,b)=>a.follow>b.follow?1:-1).map(o=><Row key={o.id} title={o.name} sub={`${o.next} · ${fmt(o.value)}`} onClick={()=>go('sales')} right={<Due d={o.follow}/>}/>)}</Card></Grid></div>}
  <div className="mt-4"><Card pad={false} title="Recent activity">{db.activity.filter(a=>admin||!/INV-|Offer|retainer|paid/.test(a.text)).slice(0,7).map(a=><Row key={a.id} title={a.text} sub={`${cn(db,a.clientId)} · ${ft(a.at)}`} onClick={()=>go('prep/'+a.clientId)}/>)}</Card></div>
 </>;
}

const Brief=({title,items,ordered,empty})=><div><h4 className="h4 mb-2">{title}</h4>{items.length?(ordered?<ol className="m-0 pl-5 space-y-1">{items.map((x,i)=><li key={i}>{x}</li>)}</ol>:<ul className="m-0 pl-5 space-y-1">{items.map((x,i)=><li key={i}>{x}</li>)}</ul>):<p className="muted m-0">{empty}</p>}</div>;
const Locked=({name})=><Card title={name}><Alert tone="warning" title="Restricted for Editors">Switch to Administrator to see {name.toLowerCase()} for this client.</Alert></Card>;

export function Prep({id}){
 const {db,role,go}=use();const admin=role==='Administrator';
 const c=db.clients.find(x=>x.id===id)||db.clients[0];
 const msg=db.messages.filter(m=>m.clientId===c.id).sort((a,b)=>a.at<b.at?1:-1)[0];
 const P=db.projects.filter(p=>p.clientId===c.id),T=db.tasks.filter(t=>t.clientId===c.id&&!t.done),I=db.invoices.filter(i=>i.clientId===c.id);
 const pos=db.pos.filter(p=>p.clientId===c.id),C=db.cands.filter(x=>pos.some(p=>p.id===x.posId)),O=db.opps.filter(o=>o.clientId===c.id);
 const openP=P.filter(p=>p.status!=='Completed'),od=I.filter(i=>i.status==='Overdue'),outst=I.filter(i=>['Pending','Overdue'].includes(i.status));
 const openO=O.filter(o=>o.stage!=='Won');
 const discuss=[msg&&`Reply to ${msg.from.split(' ').slice(-1)[0]}\u2019s ${msg.channel.toLowerCase()} message`,...P.filter(p=>p.blocked&&p.status!=='Completed').map(p=>`Unblock ${p.name}: ${p.blocked}`),...(admin?[...od.map(i=>`Payment timeline for ${i.id} (${fmt(i.amount)})`),...openO.map(o=>`${o.name}: ${o.next}`)]:[])].filter(Boolean);
 const decide=[...P.filter(p=>p.approval&&p.status!=='Completed').map(p=>p.approval),...T.filter(t=>t.type==='client').map(t=>t.title),...(admin?C.filter(x=>x.decision).map(x=>`Offer decision for ${x.name}`):[])];
 const ours=[...T.filter(t=>t.type==='us').map(t=>t.title),...(admin?I.filter(i=>i.status==='Draft').map(i=>`Send ${i.id}`):[])];
 const risks=[c.status==='At risk'&&'Relationship is flagged at risk',...P.filter(p=>p.status!=='Completed'&&(p.status==='At risk'||p.due<TODAY)).map(p=>`${p.name} is ${p.due<TODAY?'past its deadline':p.status.toLowerCase()}`),...(admin&&od.length?[`${fmt(od.reduce((a,i)=>a+i.amount,0))} overdue`]:[]),...T.filter(t=>t.due<TODAY).map(t=>`Overdue: ${t.title}`)].filter(Boolean);
 const agenda=['Acknowledge the latest message',P.some(p=>p.blocked&&p.status!=='Completed')&&'Walk through the unblock plan',decide.length&&'Close pending decisions and approvals',admin&&od.length&&'Agree a payment timeline',admin&&openO[0]&&`Next step on ${openO[0].name}`,'Confirm owners and the next meeting'].filter(Boolean);
 return <>
  <Head title="Before the client call" sub="Everything about one client, on one page.">
   <select className="inp" aria-label="Select client" value={c.id} onChange={e=>go('prep/'+e.target.value)} style={{width:240}}>{db.clients.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></Head>
  <div className="grid gap-4 lg:grid-cols-3">
   <div className="lg:col-span-2 space-y-3">
    {msg?<section className="card quote card-b" aria-label="Latest client message"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><MessageSquare size={16} style={{color:'var(--info)'}}/><b>Latest from {msg.from}</b></div><div className="flex items-center gap-2"><Tag tone="info">{msg.channel}</Tag><span className="small muted">{ft(msg.at)}</span></div></div>
     <p className="m-0 mt-2" style={{fontSize:18,lineHeight:1.45}}>{'\u201C'+msg.text+'\u201D'}</p></section>:<Alert tone="info" title="No messages yet">This client hasn’t written in.</Alert>}
    <div className="internal rounded-lg p-3"><div className="flex items-center gap-2 small font-semibold muted"><Lock size={13}/>Internal note, not visible to the client</div><p className="m-0 mt-1">{c.note}</p></div>
   </div>
   <Card title="Client overview" action={<Tag>{c.status}</Tag>}>
    <div className="h3">{c.name}</div><div className="muted small mb-3">{c.industry} · {c.city}</div>
    <dl className="grid grid-cols-[110px_1fr] gap-y-1 m-0 small"><dt className="muted">Contact</dt><dd className="m-0">{c.contact}, {c.title}</dd><dt className="muted">Email</dt><dd className="m-0 break-all"><a href={`mailto:${c.email}`} style={{color:'var(--primary)'}}>{c.email}</a></dd><dt className="muted">Phone</dt><dd className="m-0"><a href={`tel:${c.phone}`} style={{color:'var(--primary)'}}>{c.phone}</a></dd><dt className="muted">Account owner</dt><dd className="m-0">{un(db,c.owner)}</dd><dt className="muted">Last contact</dt><dd className="m-0">{fd(c.last)}</dd><dt className="muted">Next meeting</dt><dd className="m-0 font-semibold">{c.next.d===TODAY?'Today':fd(c.next.d)}, {c.next.t}</dd></dl>
   </Card>
  </div>
  <div className="mt-4"><Card title="Call preparation" action={<Tag tone="primary">{agenda.length} agenda points</Tag>}><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
   <Brief title="Important to discuss" items={discuss} empty="Nothing urgent."/><Brief title="Pending client decisions" items={decide} empty="No decisions pending."/><Brief title="Our tasks to complete" items={ours} empty="Nothing open on our side."/><Brief title="Potential risks" items={risks} empty="No risks flagged."/><Brief title="Suggested agenda" ordered items={agenda}/></div></Card></div>
  <div className="mt-4"><Grid n={2}>
   <Card pad={false} title={`Projects (${openP.length} active)`} action={<Button size="sm" variant="ghost" onClick={()=>go('projects')}>Open</Button>}>{P.length?P.map(p=><div key={p.id} className="row" style={{display:'block'}}><div className="flex justify-between gap-2"><b>{p.name}</b><Tag>{p.status}</Tag></div><div className="small muted">{un(db,p.owner)} · due {fd(p.due)}</div><Progress v={p.progress}/>{p.blocked&&<div className="small mt-1" style={{color:'var(--danger)'}}>Blocked: {p.blocked}</div>}{p.approval&&<div className="small mt-1" style={{color:'var(--warning)'}}>Awaiting client: {p.approval}</div>}</div>):<Empty title="No projects" text="No projects for this client."/>}</Card>
   {admin?<Card pad={false} title="Finance" action={<b>{fmt(outst.reduce((a,i)=>a+i.amount,0))} outstanding</b>}>{I.map(i=><Row key={i.id} title={`${i.id} · ${fmt(i.amount)}`} sub={i.status==='Paid'?`Paid ${fd(i.paidOn)}`:`Due ${fd(i.due)}`} right={<Tag>{i.status}</Tag>}/>)}</Card>:<Locked name="Finance"/>}
   {admin?<Card pad={false} title="Hiring" action={<Button size="sm" variant="ghost" onClick={()=>go('hiring')}>Open</Button>}>{pos.length?pos.map(p=><div key={p.id} className="row" style={{display:'block'}}><div className="flex justify-between"><b>{p.title}</b><Tag>{p.status}</Tag></div>{C.filter(x=>x.posId===p.id).map(x=><div key={x.id} className="small muted flex justify-between"><span>{x.name} · {x.stage}</span><span>{x.decision?'Decision pending':x.interview}</span></div>)}</div>):<Empty title="No open roles" text="No positions linked to this client."/>}</Card>:<Locked name="Hiring"/>}
   {admin?<Card pad={false} title="Sales" action={<Button size="sm" variant="ghost" onClick={()=>go('sales')}>Open</Button>}>{O.length?O.map(o=><Row key={o.id} title={`${o.name} · ${fmt(o.value)}`} sub={`Proposal: ${o.proposal} · Next: ${o.next} (${fd(o.follow)})`} right={<Tag>{o.stage}</Tag>}/>):<Empty title="No opportunities" text="Nothing in the pipeline."/>}</Card>:<Locked name="Sales"/>}
  </Grid></div></>;
}

export function Projects(){
 const {db,setDb,go,notify,act}=use();const[q,setQ]=useState(''),[st,setSt]=useState('All'),[pr,setPr]=useState('All'),[sel,setSel]=useState(null);
 const rows=db.projects.filter(p=>(st==='All'||p.status===st)&&(pr==='All'||p.priority===pr)&&(p.name+cn(db,p.clientId)).toLowerCase().includes(q.toLowerCase()));
 const p=db.projects.find(x=>x.id===sel);const n=s=>db.projects.filter(x=>x.status===s).length;
 const finish=()=>{setDb(d=>({...d,projects:d.projects.map(x=>x.id===p.id?{...x,status:'Completed',progress:100,blocked:null,approval:null}:x)}));act(`${p.name} marked completed`,p.clientId);notify('Project completed')};
 return <><Head title="Projects" sub="Delivery across every client."/>
  <Grid n={4}><Stat label="On track" value={n('On track')}/><Stat label="At risk" value={n('At risk')} tone="danger"/><Stat label="Blocked" value={n('Blocked')} tone="danger"/><Stat label="Completed" value={n('Completed')} tone="success"/></Grid>
  <div className="mt-4"><Filters><SearchBox value={q} onChange={e=>setQ(e.target.value)} aria-label="Search projects"/><Select aria-label="Status" value={st} onChange={e=>setSt(e.target.value)} options={['All','On track','At risk','Blocked','Completed']}/><Select aria-label="Priority" value={pr} onChange={e=>setPr(e.target.value)} options={['All','High','Medium','Low']}/></Filters>
  {p&&<div className="mb-4"><Card title={p.name} action={<Button size="sm" variant="ghost" onClick={()=>setSel(null)}>Close</Button>}><div className="flex flex-wrap gap-4 items-center"><div className="flex-1 min-w-[220px]"><div className="muted small">{cn(db,p.clientId)} · owner {un(db,p.owner)} · due {fd(p.due)}</div><Progress v={p.progress}/>{p.blocked&&<div className="small mt-1" style={{color:'var(--danger)'}}>Blocked: {p.blocked}</div>}{p.approval&&<div className="small" style={{color:'var(--warning)'}}>Awaiting client: {p.approval}</div>}</div><Button onClick={()=>go('prep/'+p.clientId)}>Client briefing</Button><Button variant="primary" disabled={p.status==='Completed'} onClick={finish}>Mark complete</Button></div></Card></div>}
  <Card pad={false}><Table active={sel} onRow={r=>setSel(r.id)} rows={rows} empty={<Empty title="No projects match" text="Try a different search or clear the filters." action={<Button onClick={()=>{setQ('');setSt('All');setPr('All')}}>Clear filters</Button>}/>} cols={[{h:'Project',r:r=><><b>{r.name}</b><div className="small muted">{cn(db,r.clientId)}</div></>},{h:'Status',r:r=><Tag>{r.status}</Tag>},{h:'Progress',cls:'hide-sm',r:r=><Progress v={r.progress}/>},{h:'Deadline',r:r=>r.status==='Completed'?fd(r.due):<Due d={r.due}/>},{h:'Owner',cls:'hide-sm',r:r=><span className="flex items-center gap-2"><Avatar name={un(db,r.owner)}/>{un(db,r.owner).split(' ')[0]}</span>},{h:'Priority',cls:'hide-sm',r:r=><Tag>{r.priority}</Tag>}]}/></Card></div></>;
}

export function Clients(){
 const {db,go}=use();const[q,setQ]=useState(''),[st,setSt]=useState('All');
 const rows=db.clients.filter(c=>(st==='All'||c.status===st)&&(c.name+c.contact+c.email).toLowerCase().includes(q.toLowerCase()));
 return <><Head title="Clients" sub="Click any client to open the call briefing."/>
  <Filters><SearchBox value={q} onChange={e=>setQ(e.target.value)} aria-label="Search clients"/><Select aria-label="Status" value={st} onChange={e=>setSt(e.target.value)} options={['All','Healthy','New','Needs attention','At risk']}/></Filters>
  <Card pad={false}><Table onRow={r=>go('prep/'+r.id)} rows={rows} cols={[{h:'Client',r:r=><><b>{r.name}</b><div className="small muted">{r.industry} · {r.city}</div></>},{h:'Primary contact',cls:'hide-sm',r:r=><><div>{r.contact}</div><div className="small muted">{r.email}</div></>},{h:'Status',r:r=><Tag>{r.status}</Tag>},{h:'Last interaction',cls:'hide-sm',r:r=>fd(r.last)},{h:'Outstanding work',cls:'hide-sm',r:r=>{const t=db.tasks.filter(x=>x.clientId===r.id&&!x.done).length,p=db.projects.filter(x=>x.clientId===r.id&&x.status!=='Completed').length;return `${t} tasks · ${p} projects`}},{h:'',r:r=><Button size="sm" icon={Phone} onClick={e=>{e.stopPropagation();go('prep/'+r.id)}}>Prep call</Button>}]} empty={<Empty title="No clients found" text="Adjust your search or status filter."/>}/></Card></>;
}

export function Finance(){
 const {db,setDb,notify,act}=use();const[tab,setTab]=useState('All'),[q,setQ]=useState('');
 const sum=s=>db.invoices.filter(i=>i.status===s).reduce((a,i)=>a+i.amount,0);const cnt=s=>s==='All'?db.invoices.length:db.invoices.filter(i=>i.status===s).length;
 const rows=db.invoices.filter(i=>(tab==='All'||i.status===tab)&&(i.id+cn(db,i.clientId)).toLowerCase().includes(q.toLowerCase()));
 const months={};db.invoices.filter(i=>i.paidOn).forEach(i=>{const m=new Date(i.paidOn).toLocaleDateString('en-IN',{month:'short'});months[m]=(months[m]||0)+i.amount});
 const chart=Object.entries(months).map(([m,v])=>({m,v}));
 const pay=i=>{setDb(d=>({...d,invoices:d.invoices.map(x=>x.id===i.id?{...x,status:'Paid',paidOn:TODAY}:x)}));act(`${i.id} paid, ${fmt(i.amount)} received`,i.clientId);notify(`${i.id} marked paid`)};
 const tx=db.invoices.filter(i=>i.paidOn).sort((a,b)=>a.paidOn<b.paidOn?1:-1);
 return <><Head title="Finance" sub="Revenue, invoices and payments in INR."/>
  <Grid n={4}><Stat label="Collected" value={fmt(sum('Paid'))} tone="success"/><Stat label="Pending" value={fmt(sum('Pending'))} tone="warning"/><Stat label="Overdue" value={fmt(sum('Overdue'))} tone="danger"/><Stat label="Draft, not sent" value={fmt(sum('Draft'))}/></Grid>
  <div className="mt-4"><Grid n={2}><Card title="Collected by month"><div style={{height:170}}><ResponsiveContainer><BarChart data={chart}><XAxis dataKey="m" stroke="var(--muted)" tickLine={false} axisLine={false}/><YAxis hide/><Tooltip formatter={v=>fmt(v)} contentStyle={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:8}} cursor={{fill:'var(--surface2)'}}/><Bar dataKey="v" fill="var(--primary)" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>
   <Card pad={false} title="Transaction history">{tx.slice(0,5).map(i=><Row key={i.id} title={`${cn(db,i.clientId)} · ${fmt(i.amount)}`} sub={`${i.id} · received ${fd(i.paidOn)}`} right={<Tag tone="success">Received</Tag>}/>)}</Card></Grid></div>
  <div className="mt-4"><Filters><SearchBox value={q} onChange={e=>setQ(e.target.value)} aria-label="Search invoices"/></Filters>
  <Card pad={false}><div className="px-4 pt-2"><Tabs value={tab} onChange={setTab} items={['All','Paid','Pending','Overdue','Draft'].map(k=>({k,n:cnt(k)}))}/></div>
  <Table rows={rows} empty={<Empty title="No invoices" text="Nothing in this status."/>} cols={[{h:'Invoice',r:r=><b>{r.id}</b>},{h:'Client',r:r=>cn(db,r.clientId)},{h:'Amount',r:r=>fmt(r.amount)},{h:'Due',cls:'hide-sm',r:r=>fd(r.due)},{h:'Status',r:r=><Tag>{r.status}</Tag>},{h:'',r:r=>r.status==='Paid'?null:r.status==='Draft'?<Button size="sm" onClick={()=>{setDb(d=>({...d,invoices:d.invoices.map(x=>x.id===r.id?{...x,status:'Pending'}:x)}));notify(`${r.id} sent`)}}>Send</Button>:<span className="flex gap-1"><Button size="sm" onClick={()=>notify(`Reminder sent for ${r.id}`)}>Remind</Button><Button size="sm" variant="primary" onClick={()=>pay(r)}>Mark paid</Button></span>}]}/></Card></div></>;
}

export function Hiring(){
 const {db,setDb,notify,act}=use();const[tab,setTab]=useState('Pipeline'),[q,setQ]=useState(''),[ps,setPs]=useState('All'),[sel,setSel]=useState(null);
 const pt=id=>db.pos.find(p=>p.id===id);const c=db.cands.find(x=>x.id===sel);
 const adv=x=>{const s=HSTAGES[HSTAGES.indexOf(x.stage)+1];setDb(d=>({...d,cands:d.cands.map(y=>y.id===x.id?{...y,stage:s,decision:false,interview:s==='Interview'?`Scheduled · ${D(3)}`:y.interview}:y)}));act(`${x.name} moved to ${s}`,pt(x.posId).clientId);notify(`${x.name} moved to ${s}`)};
 const list=db.cands.filter(x=>(x.name+pt(x.posId).title).toLowerCase().includes(q.toLowerCase()));
 return <><Head title="Hiring" sub="Open roles and candidates, including roles we fill for clients."/>
  <Grid n={4}><Stat label="Open positions" value={db.pos.filter(p=>p.status==='Open').length}/><Stat label="Candidates" value={db.cands.length}/><Stat label="In interview" value={db.cands.filter(x=>x.stage==='Interview').length} tone="info"/><Stat label="Decisions pending" value={db.cands.filter(x=>x.decision).length} tone="warning"/></Grid>
  <div className="mt-4"><Tabs value={tab} onChange={setTab} items={['Pipeline','Candidates','Positions']}/></div>
  {c&&<div className="mt-4"><Card title={c.name} action={<Button size="sm" variant="ghost" onClick={()=>setSel(null)}>Close</Button>}><div className="flex flex-wrap gap-3 items-center justify-between"><div className="small"><div>{pt(c.posId).title} · {cn(db,pt(c.posId).clientId)==='New lead'?'Internal':cn(db,pt(c.posId).clientId)}</div><div className="muted">{c.exp} experience · recruiter {un(db,c.owner)} · {c.interview}</div></div><div className="flex gap-2 items-center"><Tag>{c.stage}</Tag>{c.decision&&<Tag tone="warning">Decision pending</Tag>}<Button variant="primary" disabled={c.stage==='Hired'} icon={ArrowRight} onClick={()=>adv(c)}>Advance to {HSTAGES[HSTAGES.indexOf(c.stage)+1]||'—'}</Button></div></div></Card></div>}
  <div className="mt-4">{tab==='Pipeline'&&<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{HSTAGES.map(s=><div key={s} className="card"><div className="card-h"><b>{s}</b><span className="small muted">{db.cands.filter(x=>x.stage===s).length}</span></div>{db.cands.filter(x=>x.stage===s).map(x=><Row key={x.id} title={x.name} sub={pt(x.posId).title} onClick={()=>setSel(x.id)}/>)}{!db.cands.some(x=>x.stage===s)&&<p className="muted small m-0 p-4">No candidates</p>}</div>)}</div>}
  {tab==='Candidates'&&<><Filters><SearchBox value={q} onChange={e=>setQ(e.target.value)} aria-label="Search candidates"/></Filters><Card pad={false}><Table active={sel} onRow={r=>setSel(r.id)} rows={list} cols={[{h:'Candidate',r:r=><b>{r.name}</b>},{h:'Role',r:r=>pt(r.posId).title},{h:'Client',cls:'hide-sm',r:r=>cn(db,pt(r.posId).clientId)==='New lead'?'Internal':cn(db,pt(r.posId).clientId)},{h:'Stage',r:r=><Tag>{r.stage}</Tag>},{h:'Interview',cls:'hide-sm',r:r=>r.interview}]}/></Card></>}
  {tab==='Positions'&&<><Filters><Select aria-label="Position status" value={ps} onChange={e=>setPs(e.target.value)} options={['All','Open','On hold','Filled']}/></Filters><Card pad={false}><Table rows={db.pos.filter(p=>ps==='All'||p.status===ps)} cols={[{h:'Position',r:r=><b>{r.title}</b>},{h:'Client',r:r=>cn(db,r.clientId)==='New lead'?'Internal':cn(db,r.clientId)},{h:'Candidates',r:r=>db.cands.filter(x=>x.posId===r.id).length},{h:'Status',r:r=><Tag>{r.status}</Tag>}]}/></Card></>}</div></>;
}

export function Sales(){
 const {db,setDb,notify,act}=use();const[tab,setTab]=useState('Pipeline'),[src,setSrc]=useState('All'),[q,setQ]=useState('');
 const adv=o=>{const s=STAGES[STAGES.indexOf(o.stage)+1];setDb(d=>({...d,opps:d.opps.map(x=>x.id===o.id?{...x,stage:s,proposal:s==='Won'?'Accepted':x.proposal}:x)}));act(`${o.name} moved to ${s}`,o.clientId);notify(`${o.name} moved to ${s}`)};
 const rows=db.opps.filter(o=>(src==='All'||o.source===src)&&(o.name+cn(db,o.clientId)).toLowerCase().includes(q.toLowerCase()));
 const open=db.opps.filter(o=>o.stage!=='Won');const srcs=[...new Set(db.opps.map(o=>o.source))];
 const Adv=({o})=><Button size="sm" disabled={o.stage==='Won'} onClick={e=>{e.stopPropagation();adv(o)}}>{o.stage==='Won'?'Won':'Advance'}</Button>;
 return <><Head title="Sales" sub="Pipeline, deal values and follow-ups."/>
  <Grid n={4}><Stat label="Open pipeline" value={fmt(open.reduce((a,o)=>a+o.value,0))}/><Stat label="Won" value={fmt(db.opps.filter(o=>o.stage==='Won').reduce((a,o)=>a+o.value,0))} tone="success"/><Stat label="Open deals" value={open.length}/><Stat label="Follow-ups due" value={open.filter(o=>o.follow<=D(2)).length} tone="warning" sub="within 2 days"/></Grid>
  <div className="mt-4"><Grid n={2}><div className="lg:col-span-2 order-2 lg:order-1">
   <Tabs value={tab} onChange={setTab} items={['Pipeline','Opportunities']}/>
   <div className="mt-4">{tab==='Pipeline'?<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{STAGES.map(s=>{const L=db.opps.filter(o=>o.stage===s);return <div key={s} className="card"><div className="card-h"><b>{s}</b><span className="small muted">{fmt(L.reduce((a,o)=>a+o.value,0))}</span></div>{L.map(o=><div key={o.id} className="row" style={{display:'block'}}><b>{o.name}</b><div className="small muted">{cn(db,o.clientId)} · {fmt(o.value)}</div><div className="flex items-center justify-between mt-1"><Due d={o.follow}/><Adv o={o}/></div></div>)}{!L.length&&<p className="muted small m-0 p-4">No deals</p>}</div>})}</div>:<><Filters><SearchBox value={q} onChange={e=>setQ(e.target.value)} aria-label="Search opportunities"/><Select aria-label="Lead source" value={src} onChange={e=>setSrc(e.target.value)} options={['All',...srcs]}/></Filters>
   <Card pad={false}><Table rows={rows} empty={<Empty title="No opportunities" text="No deals match these filters."/>} cols={[{h:'Opportunity',r:r=><><b>{r.name}</b><div className="small muted">{cn(db,r.clientId)} · {r.source}</div></>},{h:'Value',r:r=>fmt(r.value)},{h:'Stage',r:r=><Tag>{r.stage}</Tag>},{h:'Proposal',cls:'hide-sm',r:r=><Tag>{r.proposal}</Tag>},{h:'Follow-up',r:r=><Due d={r.follow}/>},{h:'',r:r=><Adv o={r}/>}]}/></Card></>}</div></div></Grid></div>
  <div className="mt-4"><Card pad={false} title="Lead sources">{srcs.map(s=>{const L=db.opps.filter(o=>o.source===s);return <Row key={s} title={s} sub={`${L.length} deals`} right={<b>{fmt(L.reduce((a,o)=>a+o.value,0))}</b>}/>})}</Card></div></>;
}
