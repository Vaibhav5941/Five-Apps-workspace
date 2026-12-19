// Sample data. All dates are relative to "today" so the demo always feels current.
const pad=n=>String(n).padStart(2,'0');
export const D=n=>{const x=new Date();x.setDate(x.getDate()+n);return `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`};
export const TODAY=D(0);
export const fmt=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
export const fd=s=>new Date(s.slice(0,10)+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
export const ft=s=>new Date(s).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
export const STAGES=['Lead','Qualified','Proposal','Negotiation','Won'];
export const HSTAGES=['Applied','Screening','Interview','Offer','Hired'];
const at=(n,t)=>`${D(n)}T${t}:00`;
export const seed=()=>({
team:[{id:'t1',name:'Aarav Mehta',role:'Account Lead'},{id:'t2',name:'Isha Kapoor',role:'Project Manager'},{id:'t3',name:'Rohan Verma',role:'Recruiter'},{id:'t4',name:'Meera Nair',role:'Finance Manager'}],
clients:[
{id:'c1',name:'Northwind Logistics',industry:'Logistics',city:'Bhopal',contact:'Priya Sharma',title:'VP Operations',email:'priya@northwind.in',phone:'+91 98765 43210',owner:'t1',status:'At risk',last:D(0),next:{d:D(0),t:'4:30 PM'},note:'Priya is under pressure from her CEO. Lead with a fix plan, not status. Do not promise the July go-live.'},
{id:'c2',name:'Lumen Health',industry:'Healthcare',city:'Indore',contact:'Dr. Kavya Menon',title:'Head of Digital',email:'kavya@lumenhealth.in',phone:'+91 99110 22334',owner:'t1',status:'Healthy',last:D(-1),next:{d:D(1),t:'11:00 AM'},note:'Very responsive. Good moment to pitch the telehealth module.'},
{id:'c3',name:'Kesari Foods',industry:'FMCG',city:'Nagpur',contact:'Rakesh Bansal',title:'Director',email:'rakesh@kesarifoods.com',phone:'+91 98260 55121',owner:'t2',status:'Needs attention',last:D(-3),next:{d:D(3),t:'3:00 PM'},note:'Pricing sheet is two weeks late. Stay polite, be specific on dates.'},
{id:'c4',name:'Orbit Finserv',industry:'Financial services',city:'Mumbai',contact:'Sunita Arora',title:'COO',email:'sunita@orbitfin.in',phone:'+91 98200 77880',owner:'t4',status:'At risk',last:D(-2),next:{d:D(2),t:'5:00 PM'},note:'Largest unpaid invoice. Finance head is the real decision maker.'},
{id:'c5',name:'Banyan Studios',industry:'Media',city:'Pune',contact:'Imran Siddiqui',title:'Founder',email:'imran@banyan.studio',phone:'+91 97300 11992',owner:'t2',status:'New',last:D(-1),next:{d:D(5),t:'12:30 PM'},note:'Onboarded last month. Keep momentum on branding.'}],
messages:[
{id:'m1',clientId:'c1',from:'Priya Sharma',at:at(0,'09:42'),channel:'Email',text:'We still don\u2019t have a clear answer on the tracking delay. Our ops team is escalating to our CEO next week. Can we get a concrete fix plan on today\u2019s call? Please also confirm the uptime wording in the SLA.'},
{id:'m1b',clientId:'c1',from:'Priya Sharma',at:at(-3,'17:05'),channel:'WhatsApp',text:'Dashboard v2 looks better. Sending the vendor keys tomorrow.'},
{id:'m2',clientId:'c2',from:'Dr. Kavya Menon',at:at(-1,'18:10'),channel:'WhatsApp',text:'Booking flow looks great. One change: can the confirmation SMS also go out in Hindi?'},
{id:'m3',clientId:'c3',from:'Rakesh Bansal',at:at(-3,'12:20'),channel:'Slack',text:'Pricing sheet will reach you by Friday, promise. Meanwhile, can we get a demo link for our distributors?'},
{id:'m4',clientId:'c4',from:'Sunita Arora',at:at(-2,'15:48'),channel:'Email',text:'INV-2047 is with our finance head and I can\u2019t commit to a date. Also, the onboarding flow has too many steps for our field agents.'},
{id:'m5',clientId:'c5',from:'Imran Siddiqui',at:at(-1,'10:15'),channel:'WhatsApp',text:'Loved the first moodboard! Can we do a call to lock the logo direction?'}],
projects:[
{id:'p1',clientId:'c1',name:'Fleet tracking portal',owner:'t2',status:'At risk',progress:62,due:D(6),priority:'High',blocked:'Waiting on GPS vendor API keys',approval:'Approve dashboard v2 designs'},
{id:'p2',clientId:'c1',name:'Driver mobile app',owner:'t2',status:'On track',progress:35,due:D(40),priority:'Medium',blocked:null,approval:null},
{id:'p3',clientId:'c2',name:'Patient booking redesign',owner:'t2',status:'On track',progress:78,due:D(12),priority:'High',blocked:null,approval:'Sign off booking flow copy'},
{id:'p4',clientId:'c3',name:'Distributor portal',owner:'t1',status:'Blocked',progress:48,due:D(9),priority:'High',blocked:'Pricing sheet not received',approval:null},
{id:'p5',clientId:'c4',name:'Loan onboarding revamp',owner:'t2',status:'At risk',progress:55,due:D(-2),priority:'High',blocked:null,approval:null},
{id:'p6',clientId:'c5',name:'Brand and marketing site',owner:'t1',status:'On track',progress:20,due:D(30),priority:'Low',blocked:null,approval:null},
{id:'p7',clientId:'c2',name:'Clinic analytics dashboard',owner:'t2',status:'Completed',progress:100,due:D(-10),priority:'Medium',blocked:null,approval:null},
{id:'p8',clientId:'c3',name:'Mobile ordering app',owner:'t1',status:'On track',progress:66,due:D(21),priority:'Medium',blocked:null,approval:'Confirm payment gateway choice'}],
tasks:[
{id:'k1',clientId:'c1',type:'client',title:'Send GPS vendor API keys',kind:'Missing information',who:'Priya Sharma',due:D(-1)},
{id:'k2',clientId:'c1',type:'client',title:'Reply on revised SLA terms',kind:'Client response',who:'Priya Sharma',due:D(0)},
{id:'k3',clientId:'c1',type:'us',title:'Fix tracking map latency',kind:'Engineering',who:'t2',due:D(-2)},
{id:'k4',clientId:'c1',type:'us',title:'Draft revised SLA wording',kind:'Internal approval',who:'t1',due:D(0)},
{id:'k5',clientId:'c2',type:'client',title:'Upload brand assets',kind:'Missing documents',who:'Dr. Kavya Menon',due:D(-3)},
{id:'k6',clientId:'c3',type:'client',title:'Share distributor pricing sheet',kind:'Missing documents',who:'Rakesh Bansal',due:D(-4)},
{id:'k7',clientId:'c4',type:'us',title:'Compile compliance review notes',kind:'Internal task',who:'t2',due:D(-1)},
{id:'k8',clientId:'c4',type:'client',title:'Feedback on onboarding flow',kind:'Pending feedback',who:'Sunita Arora',due:D(-2)},
{id:'k9',clientId:'c5',type:'us',title:'Prepare kickoff deck',kind:'Internal task',who:'t1',due:D(2)},
{id:'k10',clientId:'c2',type:'us',title:'Review accessibility audit',kind:'Internal task',who:'t2',due:D(3)}],
invoices:[
{id:'INV-2033',clientId:'c1',amount:450000,issued:D(-75),due:D(-45),status:'Paid',paidOn:D(-48)},
{id:'INV-2041',clientId:'c1',amount:380000,issued:D(-45),due:D(-15),status:'Overdue'},
{id:'INV-2049',clientId:'c1',amount:220000,issued:D(-10),due:D(5),status:'Pending'},
{id:'INV-2052',clientId:'c1',amount:180000,issued:D(0),due:D(14),status:'Draft'},
{id:'INV-2038',clientId:'c2',amount:310000,issued:D(-40),due:D(-10),status:'Paid',paidOn:D(-20)},
{id:'INV-2050',clientId:'c2',amount:260000,issued:D(-6),due:D(9),status:'Pending'},
{id:'INV-2036',clientId:'c3',amount:540000,issued:D(-38),due:D(-8),status:'Overdue'},
{id:'INV-2044',clientId:'c3',amount:190000,issued:D(-30),due:D(-5),status:'Paid',paidOn:D(-12)},
{id:'INV-2047',clientId:'c4',amount:720000,issued:D(-52),due:D(-22),status:'Overdue'},
{id:'INV-2053',clientId:'c4',amount:150000,issued:D(0),due:D(14),status:'Draft'},
{id:'INV-2046',clientId:'c5',amount:95000,issued:D(-20),due:D(-5),status:'Paid',paidOn:D(-5)}],
pos:[
{id:'o1',clientId:'c1',title:'Fleet Data Analyst',dept:'Dedicated team',status:'Open'},
{id:'o2',clientId:'c1',title:'Backend Engineer',dept:'Dedicated team',status:'Open'},
{id:'o3',clientId:'c4',title:'QA Lead',dept:'Dedicated team',status:'On hold'},
{id:'o4',clientId:null,title:'Product Designer',dept:'Internal',status:'Open'},
{id:'o5',clientId:'c2',title:'Frontend Engineer',dept:'Dedicated team',status:'Filled'}],
cands:[
{id:'h1',name:'Ananya Joshi',posId:'o1',stage:'Interview',interview:`Panel round · ${D(1)}`,owner:'t3',decision:false,due:D(1),exp:'5 yrs'},
{id:'h2',name:'Vikram Rao',posId:'o1',stage:'Screening',interview:'Not scheduled',owner:'t3',decision:false,due:D(-1),exp:'3 yrs'},
{id:'h3',name:'Sana Qureshi',posId:'o2',stage:'Offer',interview:'Completed',owner:'t3',decision:true,due:D(0),exp:'7 yrs'},
{id:'h4',name:'Dev Malhotra',posId:'o2',stage:'Interview',interview:`Technical round · ${D(2)}`,owner:'t3',decision:false,due:D(2),exp:'4 yrs'},
{id:'h5',name:'Kabir Singh',posId:'o2',stage:'Applied',interview:'Not scheduled',owner:'t3',decision:false,due:D(-1),exp:'2 yrs'},
{id:'h6',name:'Neha Pillai',posId:'o3',stage:'Screening',interview:'Not scheduled',owner:'t3',decision:false,due:D(1),exp:'6 yrs'},
{id:'h7',name:'Arjun Das',posId:'o4',stage:'Interview',interview:`Design review · ${D(3)}`,owner:'t3',decision:false,due:D(3),exp:'4 yrs'},
{id:'h8',name:'Tara Bose',posId:'o4',stage:'Applied',interview:'Not scheduled',owner:'t3',decision:false,due:D(0),exp:'3 yrs'},
{id:'h9',name:'Rahul Iyer',posId:'o5',stage:'Hired',interview:'Completed',owner:'t3',decision:false,due:D(-9),exp:'5 yrs'}],
opps:[
{id:'s1',clientId:'c1',name:'Fleet analytics add-on',value:1200000,stage:'Proposal',source:'Referral',follow:D(2),next:'Walk through revised SLA',proposal:'Under review'},
{id:'s2',clientId:'c1',name:'Driver app phase 2',value:2500000,stage:'Qualified',source:'Existing client',follow:D(7),next:'Prepare scope document',proposal:'Not started'},
{id:'s3',clientId:'c2',name:'Telehealth module',value:1800000,stage:'Negotiation',source:'Referral',follow:D(1),next:'Send final pricing',proposal:'Sent'},
{id:'s4',clientId:'c3',name:'Retailer portal',value:950000,stage:'Lead',source:'Website',follow:D(-1),next:'Intro call',proposal:'Not started'},
{id:'s5',clientId:'c4',name:'Collections automation',value:3200000,stage:'Proposal',source:'Outbound',follow:D(3),next:'Revise proposal',proposal:'Drafting'},
{id:'s6',clientId:'c5',name:'Marketing site retainer',value:400000,stage:'Won',source:'Event',follow:D(5),next:'Kickoff',proposal:'Accepted'},
{id:'s7',clientId:null,name:'Zephyr Mobility (new lead)',value:1500000,stage:'Qualified',source:'Event',follow:D(4),next:'Share case studies',proposal:'Not started'},
{id:'s8',clientId:'c3',name:'Seasonal ordering upsell',value:600000,stage:'Negotiation',source:'Existing client',follow:D(5),next:'Confirm discount',proposal:'Under review'}],
activity:[
{id:'a1',at:at(0,'09:42'),clientId:'c1',text:'Priya Sharma emailed about the tracking delay'},
{id:'a2',at:at(0,'09:10'),clientId:'c4',text:'INV-2047 reminder sent to Orbit Finserv'},
{id:'a3',at:at(-1,'18:10'),clientId:'c2',text:'Dr. Kavya Menon approved the booking flow wireframes'},
{id:'a4',at:at(-1,'16:30'),clientId:'c1',text:'Sana Qureshi moved to Offer for Backend Engineer'},
{id:'a5',at:at(-1,'12:00'),clientId:'c3',text:'Distributor portal marked Blocked: pricing sheet missing'},
{id:'a6',at:at(-2,'11:45'),clientId:'c5',text:'Banyan Studios signed the marketing site retainer'},
{id:'a7',at:at(-2,'10:05'),clientId:'c2',text:'INV-2038 paid, \u20B93,10,000 received'}]
});
