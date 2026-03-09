import { useState, useEffect } from "react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'DM Sans',sans-serif;background:#F8F5EF;color:#0B1F3A;}
  ::-webkit-scrollbar{width:6px;}
  ::-webkit-scrollbar-thumb{background:#E5E7EB;border-radius:99px;}
  input,select,textarea,button{font-family:'DM Sans',sans-serif;}
  button{cursor:pointer;border:none;}
  .fade-in{animation:fadeIn .4s ease both;}
  .slide-up{animation:slideUp .4s cubic-bezier(.22,1,.36,1) both;}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes slideUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
  .pulse{animation:pulsate 2s infinite;}
  @keyframes pulsate{0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,.5)}50%{box-shadow:0 0 0 8px rgba(16,185,129,0)}}
  .card-hover{transition:transform .22s,box-shadow .22s;}
  .card-hover:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(0,0,0,.14)!important;}
  .slot-btn{transition:all .18s;}
  .slot-btn:hover{border-color:#0E7C6A!important;background:rgba(14,124,106,.06)!important;}
  .row-hover{transition:background .12s;}
  .row-hover:hover{background:rgba(14,124,106,.04);}
  .nav-btn{transition:all .2s;}
  .toast{position:fixed;bottom:28px;right:28px;background:#0B1F3A;color:#fff;padding:13px 22px;border-radius:12px;font-size:14px;font-weight:600;z-index:9999;animation:slideUp .3s ease both;box-shadow:0 8px 32px rgba(0,0,0,.25);}
  @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
  .spin{animation:spin 1s linear infinite;display:inline-block;}
  .bar-fill{transition:width 1s cubic-bezier(.4,0,.2,1);}
`;

// ─── DATA ────────────────────────────────────────────────────
const OFFICES = [
  {id:"ration",  label:"Ration Shop",        icon:"🛒",color:"#E65C00",bg:"#FFF3E0",services:["New Ration Card","Card Renewal","Beneficiary Update","Grievance Redressal","Portability Request"]},
  {id:"eb",      label:"EB Office",           icon:"⚡",color:"#D97706",bg:"#FFFBEB",services:["New Connection","Bill Payment","Load Change","Meter Complaint","Name Transfer"]},
  {id:"hospital",label:"Govt Hospital",       icon:"🏥",color:"#DC2626",bg:"#FEF2F2",services:["OPD Consultation","Lab Tests","Vaccination","Specialist Referral","Certificate Issue"]},
  {id:"passport",label:"Passport Office",     icon:"📘",color:"#2563EB",bg:"#EFF6FF",services:["Fresh Passport","Renewal","Tatkal Application","Police Clearance","Address Change"]},
  {id:"aadhaar", label:"Aadhaar Center",      icon:"🪪",color:"#7C3AED",bg:"#F5F3FF",services:["New Enrolment","Address Update","Mobile Update","Biometric Update","Name Correction"]},
  {id:"rto",     label:"RTO Office",          icon:"🚗",color:"#059669",bg:"#ECFDF5",services:["DL Application","RC Transfer","Vehicle Fitness","Permit Application","NOC Request"]},
];

const SLOTS = ["09:00 AM","09:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM","12:00 PM","02:00 PM","02:30 PM","03:00 PM","03:30 PM","04:00 PM"];
const BUSY  = {[SLOTS[0]]:85,[SLOTS[1]]:70,[SLOTS[2]]:62,[SLOTS[3]]:38,[SLOTS[4]]:28,[SLOTS[5]]:22,[SLOTS[6]]:52,[SLOTS[7]]:68,[SLOTS[8]]:55,[SLOTS[9]]:32,[SLOTS[10]]:18,[SLOTS[11]]:12};
const NAMES = ["Rajesh K.","Meena S.","Arjun P.","Lakshmi R.","Suresh V.","Priya N.","Kumar M.","Anitha B.","Vijay T.","Deepa C.","Ravi L.","Sunita G."];

function makeQueue(officeId) {
  const off = OFFICES.find(o=>o.id===officeId);
  return NAMES.map((name,i)=>({
    id:i+1,
    token:`${officeId.slice(0,2).toUpperCase()}${String(i+1).padStart(3,"0")}`,
    name,
    service: off.services[i%off.services.length],
    status: i===0?"serving":i===1?"next":"waiting",
    priority: i===3||i===7,
    slot: SLOTS[i%SLOTS.length],
    wait: i===0?0:(i*7+3),
    phone:`98${String(Math.floor(10000000+Math.random()*89999999))}`,
  }));
}

// ─── BADGE ───────────────────────────────────────────────────
function StatusBadge({status,priority}) {
  const cfg={serving:{bg:"#DCFCE7",c:"#166534",t:"🟢 Serving"},next:{bg:"#FEF3C7",c:"#92400E",t:"🟡 Up Next"},waiting:{bg:"#F3F4F6",c:"#4B5563",t:"⏳ Waiting"}};
  const s=cfg[status]||cfg.waiting;
  return (
    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
      <span style={{background:s.bg,color:s.c,padding:"3px 10px",borderRadius:99,fontSize:12,fontWeight:700}}>{s.t}</span>
      {priority&&<span style={{background:"linear-gradient(135deg,#7C3AED,#A78BFA)",color:"#fff",fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:99}}>Senior</span>}
    </div>
  );
}

// ─── HEADER ──────────────────────────────────────────────────
function Header({tab,setTab,notif}) {
  const navs=[{id:"home",t:"📋 Book Token"},{id:"queue",t:"📡 Live Queue"},{id:"token",t:"🎫 My Token"},{id:"admin",t:"🛡 Admin"}];
  return (
    <header style={{background:"linear-gradient(135deg,#0B1F3A 0%,#122848 100%)",color:"#fff",padding:"0 20px",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 24px rgba(0,0,0,.28)"}}>
      <div style={{maxWidth:1080,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0 8px",borderBottom:"1px solid rgba(255,255,255,.1)"}}>
          <div style={{width:38,height:38,background:"#F59E0B",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🏛️</div>
          <div>
            <div style={{fontFamily:"DM Serif Display,serif",fontSize:18,letterSpacing:.3}}>SmartQ Gov Portal</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.5)",letterSpacing:.8,textTransform:"uppercase"}}>Tamil Nadu Digital Services</div>
          </div>
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:16}}>
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"rgba(255,255,255,.6)"}}>
              <span className="pulse" style={{width:8,height:8,borderRadius:"50%",background:"#10B981",display:"inline-block"}}></span>
              <span>Live</span>
            </div>
            <div style={{position:"relative",fontSize:22,cursor:"pointer"}}>
              🔔
              {notif>0&&<span style={{position:"absolute",top:-4,right:-4,width:17,height:17,borderRadius:"50%",background:"#EF4444",color:"#fff",fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>{notif}</span>}
            </div>
          </div>
        </div>
        <nav style={{display:"flex",gap:4,padding:"8px 0",overflowX:"auto"}}>
          {navs.map(n=>(
            <button key={n.id} onClick={()=>setTab(n.id)} className="nav-btn"
              style={{padding:"7px 16px",borderRadius:99,fontSize:13,fontWeight:600,background:tab===n.id?"#fff":"transparent",color:tab===n.id?"#0B1F3A":"rgba(255,255,255,.7)",whiteSpace:"nowrap"}}>
              {n.t}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

// ─── HOME ────────────────────────────────────────────────────
function HomeTab({onBook}) {
  const [step,setStep]=useState(0);
  const [office,setOffice]=useState(null);
  const [service,setService]=useState("");
  const [slot,setSlot]=useState("");
  const [name,setName]=useState("");
  const [phone,setPhone]=useState("");
  const [isPriority,setIsPriority]=useState(false);
  const [date,setDate]=useState("");
  const [confirmed,setConfirmed]=useState(null);

  useEffect(()=>{const d=new Date();setDate(d.toISOString().split("T")[0]);},[]);

  const steps=["Choose Office","Select Service & Time","Your Details"];

  function confirm() {
    if(name.length<2||phone.length!==10) return;
    const tok=`${office.id.slice(0,2).toUpperCase()}${String(Math.floor(Math.random()*900)+100)}`;
    const data={token:tok,office,service,slot,name,phone,priority:isPriority,date,wait:Math.floor(Math.random()*35)+8};
    setConfirmed(data);
    onBook(data);
  }

  if(confirmed) return (
    <div className="fade-in" style={{maxWidth:520,margin:"0 auto",padding:"40px 16px",textAlign:"center"}}>
      <div style={{fontSize:80,marginBottom:16}}>🎉</div>
      <h2 style={{fontFamily:"DM Serif Display,serif",fontSize:34,color:"#0B1F3A",marginBottom:8}}>Token Booked!</h2>
      <p style={{color:"#4B5563",marginBottom:32,fontSize:15}}>We'll notify you before your turn. Save your token below.</p>
      <div style={{background:"#fff",borderRadius:20,padding:"36px 40px",boxShadow:"0 0 0 3px #F59E0B, 0 12px 40px rgba(245,158,11,.2)",display:"inline-block",marginBottom:28}}>
        <div style={{fontSize:11,fontWeight:700,color:"#9CA3AF",letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Token Number</div>
        <div style={{fontFamily:"DM Serif Display,serif",fontSize:68,color:"#0B1F3A",lineHeight:1}}>{confirmed.token}</div>
        <div style={{fontSize:14,color:"#4B5563",marginTop:4}}>{confirmed.office.label}</div>
        {confirmed.priority&&<div style={{marginTop:10,display:"inline-block",background:"linear-gradient(135deg,#7C3AED,#A78BFA)",color:"#fff",fontSize:12,fontWeight:700,padding:"4px 12px",borderRadius:99}}>Priority Queue</div>}
      </div>
      <div style={{background:"#FEF3C7",borderRadius:12,padding:"14px 20px",marginBottom:28,display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
        {[["⏰ Slot",confirmed.slot],["📅 Date",confirmed.date],["⏱ Est. Wait",`~${confirmed.wait} mins`]].map(([k,v])=>(
          <div key={k} style={{textAlign:"center"}}>
            <div style={{fontSize:12,color:"#92400E"}}>{k}</div>
            <div style={{fontWeight:700,color:"#78350F",fontSize:14}}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
        <button onClick={()=>{setConfirmed(null);setStep(0);setOffice(null);setService("");setSlot("");setName("");setPhone("");}} style={{padding:"12px 28px",background:"#0B1F3A",color:"#fff",borderRadius:99,fontWeight:700,fontSize:14}}>+ Book Another</button>
        <button style={{padding:"12px 28px",background:"#0E7C6A",color:"#fff",borderRadius:99,fontWeight:700,fontSize:14}}>📤 Share Token</button>
      </div>
    </div>
  );

  return (
    <div className="fade-in" style={{maxWidth:760,margin:"0 auto",padding:"32px 16px"}}>
      <div style={{marginBottom:28}}>
        <h1 style={{fontFamily:"DM Serif Display,serif",fontSize:34,color:"#0B1F3A",marginBottom:6}}>Book Your Token</h1>
        <p style={{color:"#4B5563",fontSize:15}}>Skip the queue — get your token online in under 2 minutes.</p>
      </div>

      {/* Steps indicator */}
      <div style={{display:"flex",alignItems:"center",marginBottom:32}}>
        {steps.map((s,i)=>(
          <div key={i} style={{display:"contents"}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:step>i?"#0E7C6A":step===i?"#0B1F3A":"#E5E7EB",color:step>=i?"#fff":"#9CA3AF",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,flexShrink:0,transition:"all .3s"}}>
              {step>i?"✓":i+1}
            </div>
            {i<steps.length-1&&<div style={{flex:1,height:2,background:step>i?"#0E7C6A":"#E5E7EB",transition:"background .4s"}}/>}
          </div>
        ))}
      </div>

      {/* STEP 0: Choose office */}
      {step===0&&(
        <div className="slide-up">
          <p style={{fontWeight:700,fontSize:15,marginBottom:16,color:"#1F2937"}}>Select Government Office</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))",gap:14,marginBottom:28}}>
            {OFFICES.map(o=>(
              <div key={o.id} className="card-hover" onClick={()=>setOffice(o)}
                style={{padding:"20px 16px",borderRadius:16,background:"#fff",border:`2.5px solid ${office?.id===o.id?o.color:"#E5E7EB"}`,cursor:"pointer",boxShadow:"0 2px 8px rgba(0,0,0,.06)",position:"relative",overflow:"hidden"}}>
                {office?.id===o.id&&<div style={{position:"absolute",top:0,left:0,right:0,height:3,background:o.color}}/>}
                <div style={{fontSize:36,marginBottom:10}}>{o.icon}</div>
                <div style={{fontWeight:700,color:"#0B1F3A",fontSize:14,lineHeight:1.3}}>{o.label}</div>
                <div style={{fontSize:12,color:"#9CA3AF",marginTop:4}}>{o.services.length} services</div>
                {office?.id===o.id&&<div style={{marginTop:10,fontSize:12,fontWeight:700,color:o.color}}>✓ Selected</div>}
              </div>
            ))}
          </div>
          <button onClick={()=>office&&setStep(1)} style={{padding:"13px 36px",background:office?"#0B1F3A":"#E5E7EB",color:office?"#fff":"#9CA3AF",borderRadius:99,fontWeight:700,fontSize:15,transition:"all .2s"}}>
            Continue →
          </button>
        </div>
      )}

      {/* STEP 1: Service + Slot */}
      {step===1&&(
        <div className="slide-up">
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20,padding:"14px 18px",background:office.bg,borderRadius:12}}>
            <span style={{fontSize:28}}>{office.icon}</span>
            <div>
              <div style={{fontFamily:"DM Serif Display,serif",fontSize:20,color:"#0B1F3A"}}>{office.label}</div>
              <div style={{fontSize:12,color:"#6B7280"}}>Select your service and time slot</div>
            </div>
          </div>
          <p style={{fontWeight:700,fontSize:14,marginBottom:12,color:"#1F2937"}}>Choose Service</p>
          <div style={{display:"grid",gap:8,marginBottom:24}}>
            {office.services.map(s=>(
              <div key={s} onClick={()=>setService(s)}
                style={{padding:"12px 16px",borderRadius:10,background:service===s?office.color:"#fff",color:service===s?"#fff":"#1F2937",border:`2px solid ${service===s?office.color:"#E5E7EB"}`,cursor:"pointer",display:"flex",justifyContent:"space-between",fontWeight:service===s?700:400,fontSize:14,transition:"all .2s"}}>
                {s}{service===s&&<span>✓</span>}
              </div>
            ))}
          </div>
          <p style={{fontWeight:700,fontSize:14,marginBottom:12,color:"#1F2937"}}>Preferred Time Slot</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:28}}>
            {SLOTS.map(sl=>{
              const b=BUSY[sl]||50;
              const lbl=b<30?"🟢 Free":b<55?"🟡 Moderate":"🔴 Busy";
              const sel=slot===sl;
              return(
                <div key={sl} className="slot-btn" onClick={()=>setSlot(sl)}
                  style={{padding:"10px 8px",borderRadius:10,background:sel?"#0E7C6A":"#fff",border:`2px solid ${sel?"#0E7C6A":"#E5E7EB"}`,cursor:"pointer",textAlign:"center",color:sel?"#fff":"#1F2937"}}>
                  <div style={{fontWeight:700,fontSize:13}}>{sl}</div>
                  <div style={{fontSize:10,marginTop:2,opacity:.8}}>{lbl}</div>
                  <div style={{marginTop:5,height:3,borderRadius:99,background:sel?"rgba(255,255,255,.3)":"#F3F4F6"}}>
                    <div style={{height:"100%",width:`${b}%`,borderRadius:99,background:sel?"rgba(255,255,255,.7)":b<30?"#10B981":b<55?"#F59E0B":"#EF4444"}}/>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setStep(0)} style={{padding:"12px 22px",borderRadius:99,background:"#F3F4F6",color:"#4B5563",fontWeight:700}}>← Back</button>
            <button onClick={()=>service&&slot&&setStep(2)} style={{padding:"12px 36px",borderRadius:99,background:service&&slot?"#0B1F3A":"#E5E7EB",color:service&&slot?"#fff":"#9CA3AF",fontWeight:700,fontSize:15,transition:"all .2s"}}>Continue →</button>
          </div>
        </div>
      )}

      {/* STEP 2: Details */}
      {step===2&&(
        <div className="slide-up">
          <p style={{fontWeight:700,fontSize:15,marginBottom:20,color:"#1F2937"}}>Enter Your Details</p>
          <div style={{background:"#fff",borderRadius:16,padding:26,boxShadow:"0 4px 16px rgba(0,0,0,.08)",display:"flex",flexDirection:"column",gap:18,marginBottom:20}}>
            {[{l:"Full Name",v:name,s:setName,t:"text",p:"e.g. Rajesh Kumar"},{l:"Mobile Number",v:phone,s:setPhone,t:"tel",p:"10-digit number",max:10}].map(f=>(
              <div key={f.l}>
                <label style={{fontSize:13,fontWeight:600,color:"#6B7280",display:"block",marginBottom:6}}>{f.l}</label>
                <input value={f.v} onChange={e=>f.s(e.target.value)} type={f.t} placeholder={f.p} maxLength={f.max}
                  style={{width:"100%",padding:"12px 16px",borderRadius:10,border:"2px solid #E5E7EB",fontSize:15,color:"#0B1F3A",background:"#F9FAFB",outline:"none",transition:"border .2s"}}
                  onFocus={e=>e.target.style.borderColor="#0E7C6A"}
                  onBlur={e=>e.target.style.borderColor="#E5E7EB"}
                />
              </div>
            ))}
            <div>
              <label style={{fontSize:13,fontWeight:600,color:"#6B7280",display:"block",marginBottom:6}}>Preferred Date</label>
              <input type="date" value={date} onChange={e=>setDate(e.target.value)}
                style={{width:"100%",padding:"12px 16px",borderRadius:10,border:"2px solid #E5E7EB",fontSize:15,background:"#F9FAFB",outline:"none"}}/>
            </div>
            <label style={{display:"flex",alignItems:"center",gap:14,cursor:"pointer",padding:"14px 16px",borderRadius:10,border:`2px solid ${isPriority?"#7C3AED":"#E5E7EB"}`,background:isPriority?"rgba(124,58,237,.05)":"#F9FAFB",transition:"all .2s"}}>
              <input type="checkbox" checked={isPriority} onChange={e=>setIsPriority(e.target.checked)} style={{width:18,height:18,accentColor:"#7C3AED"}}/>
              <div>
                <div style={{fontWeight:700,fontSize:14,color:"#0B1F3A"}}>🧓 Priority Queue</div>
                <div style={{fontSize:12,color:"#6B7280",marginTop:2}}>For Senior Citizens 60+, Pregnant Women, Differently-abled</div>
              </div>
            </label>
          </div>

          {/* Summary */}
          <div style={{background:"rgba(14,124,106,.08)",borderRadius:12,padding:"16px 20px",border:"1px solid rgba(14,124,106,.2)",marginBottom:20}}>
            <p style={{fontSize:13,fontWeight:700,color:"#0E7C6A",marginBottom:10}}>📋 Booking Summary</p>
            {[["Office",office.label],["Service",service],["Slot",slot],["Date",date]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:6}}>
                <span style={{color:"#6B7280"}}>{k}</span>
                <span style={{fontWeight:700,color:"#0B1F3A"}}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setStep(1)} style={{padding:"12px 22px",borderRadius:99,background:"#F3F4F6",color:"#4B5563",fontWeight:700}}>← Back</button>
            <button onClick={confirm} style={{flex:1,padding:"14px 0",borderRadius:99,background:name.length>1&&phone.length===10?"linear-gradient(135deg,#0E7C6A,#0FA882)":"#E5E7EB",color:name.length>1&&phone.length===10?"#fff":"#9CA3AF",fontWeight:700,fontSize:16,boxShadow:name.length>1&&phone.length===10?"0 4px 18px rgba(14,124,106,.35)":"none",transition:"all .2s"}}>
              🎫 Confirm Booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── LIVE QUEUE ───────────────────────────────────────────────
function QueueTab() {
  const [selId,setSelId]=useState("hospital");
  const [queue,setQueue]=useState(()=>makeQueue("hospital"));
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState("all");

  useEffect(()=>{setQueue(makeQueue(selId));},[selId]);

  const off=OFFICES.find(o=>o.id===selId);
  const serving=queue.find(q=>q.status==="serving");
  const next=queue.find(q=>q.status==="next");

  const shown=queue.filter(q=>{
    const ms=!search||q.token.toLowerCase().includes(search.toLowerCase())||q.name.toLowerCase().includes(search.toLowerCase());
    const mf=filter==="all"||q.status===filter||(filter==="priority"&&q.priority);
    return ms&&mf;
  });

  return (
    <div className="fade-in" style={{maxWidth:1000,margin:"0 auto",padding:"32px 16px"}}>
      {/* Office tabs */}
      <div style={{display:"flex",gap:8,marginBottom:28,overflowX:"auto",paddingBottom:4}}>
        {OFFICES.map(o=>(
          <button key={o.id} onClick={()=>setSelId(o.id)}
            style={{display:"flex",alignItems:"center",gap:7,padding:"9px 16px",borderRadius:99,background:selId===o.id?o.color:"#fff",color:selId===o.id?"#fff":"#4B5563",border:`2px solid ${selId===o.id?o.color:"#E5E7EB"}`,fontWeight:600,fontSize:13,whiteSpace:"nowrap",transition:"all .2s",boxShadow:selId===o.id?"0 4px 14px rgba(0,0,0,.18)":"0 1px 4px rgba(0,0,0,.06)"}}>
            {o.icon} {o.label}
          </button>
        ))}
      </div>

      {/* Serving cards */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:20}}>
        <div style={{background:"linear-gradient(135deg,#0B1F3A,#1a3a5c)",borderRadius:16,padding:22,color:"#fff"}}>
          <div style={{fontSize:11,letterSpacing:1.5,opacity:.55,textTransform:"uppercase",marginBottom:4}}>Now Serving</div>
          <div style={{fontFamily:"DM Serif Display,serif",fontSize:52,color:"#FCD34D",lineHeight:1}}>{serving?.token}</div>
          <div style={{fontSize:13,opacity:.75,marginTop:4}}>{serving?.name} · {serving?.service}</div>
          <div style={{marginTop:10}}><StatusBadge status="serving"/></div>
        </div>
        <div style={{background:"#fff",borderRadius:16,padding:22,boxShadow:"0 4px 16px rgba(0,0,0,.08)"}}>
          <div style={{fontSize:11,letterSpacing:1.5,color:"#9CA3AF",textTransform:"uppercase",marginBottom:4}}>Up Next</div>
          <div style={{fontFamily:"DM Serif Display,serif",fontSize:52,color:"#F59E0B",lineHeight:1}}>{next?.token}</div>
          <div style={{fontSize:13,color:"#6B7280",marginTop:4}}>{next?.name} · {next?.service}</div>
          <div style={{marginTop:10}}><StatusBadge status="next"/></div>
        </div>
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:20}}>
        {[{l:"In Queue",v:queue.length,ic:"👥",c:"#3B82F6"},{l:"Avg Wait",v:"~24 min",ic:"⏱",c:"#0E7C6A"},{l:"Served Today",v:43,ic:"✅",c:"#10B981"},{l:"Priority",v:queue.filter(q=>q.priority).length,ic:"🧓",c:"#7C3AED"}].map(s=>(
          <div key={s.l} style={{background:"#fff",borderRadius:12,padding:"14px 10px",boxShadow:"0 2px 8px rgba(0,0,0,.06)",textAlign:"center"}}>
            <div style={{fontSize:22}}>{s.ic}</div>
            <div style={{fontFamily:"DM Serif Display,serif",fontSize:26,color:s.c,lineHeight:1.1}}>{s.v}</div>
            <div style={{fontSize:11,color:"#9CA3AF",marginTop:3}}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Search & filter */}
      <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap"}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search name or token…"
          style={{flex:1,minWidth:180,padding:"9px 16px",borderRadius:99,border:"2px solid #E5E7EB",fontSize:14,background:"#fff",outline:"none"}}
          onFocus={e=>e.target.style.borderColor="#0E7C6A"} onBlur={e=>e.target.style.borderColor="#E5E7EB"}/>
        {["all","serving","next","waiting","priority"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)}
            style={{padding:"9px 14px",borderRadius:99,background:filter===f?"#0B1F3A":"#fff",color:filter===f?"#fff":"#4B5563",border:"2px solid #E5E7EB",fontWeight:600,fontSize:12,textTransform:"capitalize",transition:"all .2s"}}>
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{background:"#fff",borderRadius:16,boxShadow:"0 4px 16px rgba(0,0,0,.08)",overflow:"hidden",marginBottom:16}}>
        <div style={{padding:"12px 18px",background:"#F9FAFB",borderBottom:"2px solid #F3F4F6",display:"grid",gridTemplateColumns:"80px 1fr 1fr 90px 60px",gap:10,fontSize:11,fontWeight:700,color:"#9CA3AF",textTransform:"uppercase",letterSpacing:.8}}>
          <span>Token</span><span>Citizen</span><span>Service</span><span>Status</span><span>Wait</span>
        </div>
        {shown.length===0?<div style={{padding:36,textAlign:"center",color:"#9CA3AF"}}>No results</div>:shown.map(q=>(
          <div key={q.id} className="row-hover" style={{padding:"12px 18px",borderBottom:"1px solid #F3F4F6",display:"grid",gridTemplateColumns:"80px 1fr 1fr 90px 60px",gap:10,alignItems:"center",background:q.status==="serving"?"rgba(16,185,129,.03)":q.priority?"rgba(124,58,237,.02)":"#fff"}}>
            <div style={{fontFamily:"DM Serif Display,serif",fontSize:17,color:q.status==="serving"?"#0E7C6A":"#0B1F3A"}}>{q.token}</div>
            <div>
              <div style={{fontWeight:600,fontSize:13}}>{q.name}</div>
              <div style={{fontSize:11,color:"#9CA3AF"}}>{q.slot}</div>
            </div>
            <div style={{fontSize:12,color:"#4B5563"}}>{q.service}</div>
            <StatusBadge status={q.status} priority={q.priority}/>
            <div style={{fontSize:13,fontWeight:700,color:q.wait===0?"#10B981":"#4B5563"}}>{q.wait===0?"Now":q.wait+"m"}</div>
          </div>
        ))}
      </div>

      {/* Load bar */}
      <div style={{background:"#fff",borderRadius:12,padding:"14px 18px",boxShadow:"0 2px 8px rgba(0,0,0,.06)"}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:13,fontWeight:600,color:"#4B5563",marginBottom:8}}>
          <span>Queue Load — {off.label}</span><span>{Math.round((queue.length/20)*100)}%</span>
        </div>
        <div style={{height:10,borderRadius:99,background:"#F3F4F6"}}>
          <div className="bar-fill" style={{height:"100%",borderRadius:99,width:`${(queue.length/20)*100}%`,background:queue.length>15?"#EF4444":queue.length>8?"#F59E0B":"#10B981"}}/>
        </div>
        <div style={{marginTop:8,fontSize:12,color:"#9CA3AF"}}>💡 Least crowded: <strong style={{color:"#0E7C6A"}}>11:30 AM – 12:00 PM</strong></div>
      </div>
    </div>
  );
}

// ─── MY TOKEN ─────────────────────────────────────────────────
function TokenTab({booking}) {
  const [input,setInput]=useState("");
  const [tracked,setTracked]=useState(null);

  if(!booking&&!tracked) return (
    <div className="fade-in" style={{maxWidth:480,margin:"60px auto",padding:24,textAlign:"center"}}>
      <div style={{fontSize:64,marginBottom:16}}>🎫</div>
      <h2 style={{fontFamily:"DM Serif Display,serif",fontSize:28,color:"#0B1F3A",marginBottom:8}}>Track Your Token</h2>
      <p style={{color:"#4B5563",marginBottom:28,fontSize:15}}>Enter your token number to see live status and estimated wait.</p>
      <div style={{display:"flex",gap:10}}>
        <input value={input} onChange={e=>setInput(e.target.value.toUpperCase())} placeholder="e.g. RA042"
          style={{flex:1,padding:"13px 18px",borderRadius:99,border:"2px solid #E5E7EB",fontSize:16,textAlign:"center",outline:"none"}}/>
        <button onClick={()=>input.length>2&&setTracked({token:input,office:OFFICES[0],service:"Card Renewal",slot:"10:30 AM",wait:28,priority:false})}
          style={{padding:"13px 24px",background:"#0B1F3A",color:"#fff",borderRadius:99,fontWeight:700,fontSize:14}}>Track</button>
      </div>
      <p style={{marginTop:20,color:"#9CA3AF",fontSize:13}}>No token yet? <span style={{color:"#0E7C6A",fontWeight:700,cursor:"pointer"}}>Book one →</span></p>
    </div>
  );

  const bk=booking||tracked;
  const pos=Math.floor(Math.random()*4)+2;
  const progress=Math.round((1-pos/12)*100);

  const timeline=[
    {t:"Token Booked",done:true,time:"09:15 AM"},
    {t:"Confirmed & In Queue",done:true,time:"10:30 AM"},
    {t:"Your Turn Soon",done:pos<=3,time:pos<=3?"~11:20 AM":"—"},
    {t:"Being Served",done:false,time:"—"},
    {t:"Complete ✓",done:false,time:"—"},
  ];

  return (
    <div className="fade-in" style={{maxWidth:580,margin:"0 auto",padding:"32px 16px"}}>
      <h1 style={{fontFamily:"DM Serif Display,serif",fontSize:30,color:"#0B1F3A",marginBottom:4}}>My Token</h1>
      <p style={{color:"#4B5563",marginBottom:24}}>Live queue tracking and status updates.</p>

      {/* Token card */}
      <div style={{background:"linear-gradient(135deg,#0B1F3A,#1a3a5c)",borderRadius:20,padding:"28px 24px",color:"#fff",marginBottom:16,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-20,right:-20,width:110,height:110,borderRadius:"50%",background:"rgba(255,255,255,.05)"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:11,opacity:.5,letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Token</div>
            <div style={{fontFamily:"DM Serif Display,serif",fontSize:56,color:"#FCD34D",lineHeight:1}}>{bk.token}</div>
          </div>
          <div style={{background:"rgba(255,255,255,.1)",borderRadius:12,padding:"10px 16px",textAlign:"center"}}>
            <div style={{fontSize:11,opacity:.5,marginBottom:2}}>Position</div>
            <div style={{fontFamily:"DM Serif Display,serif",fontSize:30,color:"#FCD34D"}}>{pos}</div>
            <div style={{fontSize:11,opacity:.5}}>in queue</div>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:12,marginTop:18}}>
          {[["Office",bk.office?.label||"—"],["Service",bk.service||"—"],["Slot",bk.slot||"—"],["Est. Wait",`~${bk.wait||pos*8} min`]].map(([k,v])=>(
            <div key={k}>
              <div style={{fontSize:11,opacity:.5,marginBottom:2}}>{k}</div>
              <div style={{fontWeight:600,fontSize:14}}>{v}</div>
            </div>
          ))}
        </div>
        {bk.priority&&<div style={{marginTop:14,display:"inline-block",background:"linear-gradient(135deg,#7C3AED,#A78BFA)",fontSize:12,fontWeight:700,padding:"4px 12px",borderRadius:99}}>Priority Queue</div>}
      </div>

      {/* Progress */}
      <div style={{background:"#fff",borderRadius:14,padding:"18px 20px",boxShadow:"0 4px 14px rgba(0,0,0,.08)",marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:13,fontWeight:600,marginBottom:8}}>
          <span style={{color:"#4B5563"}}>Queue Progress</span>
          <span style={{color:"#0E7C6A"}}>{progress}% ahead of you</span>
        </div>
        <div style={{height:12,borderRadius:99,background:"#F3F4F6"}}>
          <div className="bar-fill" style={{height:"100%",borderRadius:99,width:`${progress}%`,background:"linear-gradient(90deg,#0E7C6A,#0FA882)"}}/>
        </div>
        <div style={{marginTop:8,fontSize:12,color:"#9CA3AF"}}>📍 {pos} person{pos!==1?"s":""} ahead · counter opens at {bk.slot||"10:30 AM"}</div>
      </div>

      {/* Timeline */}
      <div style={{background:"#fff",borderRadius:14,padding:"18px 20px",boxShadow:"0 4px 14px rgba(0,0,0,.08)",marginBottom:14}}>
        <div style={{fontWeight:700,fontSize:15,color:"#0B1F3A",marginBottom:18}}>Live Timeline</div>
        {timeline.map((s,i)=>(
          <div key={i} style={{display:"flex",gap:14,marginBottom:i<timeline.length-1?18:0}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
              <div style={{width:28,height:28,borderRadius:"50%",background:s.done?"#0E7C6A":"#E5E7EB",color:s.done?"#fff":"#9CA3AF",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,flexShrink:0,transition:"all .3s"}}>
                {s.done?"✓":i+1}
              </div>
              {i<timeline.length-1&&<div style={{width:2,flex:1,minHeight:14,background:s.done?"#0E7C6A":"#E5E7EB",marginTop:4}}/>}
            </div>
            <div style={{paddingBottom:i<timeline.length-1?12:0}}>
              <div style={{fontWeight:600,color:s.done?"#0B1F3A":"#9CA3AF",fontSize:14}}>{s.t}</div>
              <div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>{s.time}</div>
            </div>
          </div>
        ))}
      </div>

      {/* SMS alert */}
      <div style={{background:"#FFFBEB",borderRadius:12,padding:"14px 18px",border:"1px solid #FDE68A",display:"flex",gap:12,alignItems:"center"}}>
        <span style={{fontSize:24}}>📱</span>
        <div>
          <div style={{fontWeight:700,fontSize:14,color:"#1F2937"}}>SMS Alert Active</div>
          <div style={{fontSize:13,color:"#4B5563"}}>You'll get an SMS when {Math.max(1,pos-1)} person{pos-1!==1?"s":""} remain ahead of you.</div>
        </div>
        <span style={{marginLeft:"auto",background:"#10B981",color:"#fff",fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:99,flexShrink:0}}>ON</span>
      </div>
    </div>
  );
}

// ─── ADMIN ────────────────────────────────────────────────────
function AdminTab() {
  const [offId,setOffId]=useState("hospital");
  const [queue,setQueue]=useState(()=>makeQueue("hospital"));
  const [served,setServed]=useState(0);
  const [toast,setToast]=useState("");

  useEffect(()=>{setQueue(makeQueue(offId));setServed(0);},[offId]);

  function showToast(m){setToast(m);setTimeout(()=>setToast(""),2800);}

  function callNext(){
    setQueue(q=>{
      const si=q.findIndex(x=>x.status==="serving");
      if(si===-1) return q;
      const ni=q.findIndex(x=>x.status==="next");
      const u=[...q];
      // remove serving
      u.splice(si,1);
      if(ni!==-1){
        const realNi=u.findIndex(x=>x.status==="next");
        if(realNi!==-1){u[realNi]={...u[realNi],status:"serving"};}
        const wt=u.findIndex(x=>x.status==="waiting");
        if(wt!==-1){u[wt]={...u[wt],status:"next"};}
      }
      return u;
    });
    setServed(s=>s+1);
    showToast("✅ Called next token");
  }

  function skip(){
    setQueue(q=>{const i=q.findIndex(x=>x.status==="serving");if(i===-1)return q;const u=[...q];const moved={...u[i],status:"waiting"};u.splice(i,1);u.push(moved);const ni=u.findIndex(x=>x.status==="next");if(ni!==-1){u[ni]={...u[ni],status:"serving"};}return u;});
    showToast("⏭ Token moved to end");
  }

  const serving=queue.find(x=>x.status==="serving");
  const off=OFFICES.find(o=>o.id===offId);

  return (
    <div className="fade-in" style={{maxWidth:1000,margin:"0 auto",padding:"32px 16px"}}>
      {toast&&<div className="toast">{toast}</div>}
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:22}}>
        <div style={{width:42,height:42,background:"#0B1F3A",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🛡️</div>
        <div>
          <h1 style={{fontFamily:"DM Serif Display,serif",fontSize:26,color:"#0B1F3A"}}>Admin Console</h1>
          <p style={{fontSize:13,color:"#4B5563"}}>Real-time queue control and monitoring</p>
        </div>
      </div>

      {/* Office selector */}
      <div style={{display:"flex",gap:8,marginBottom:20,flexWrap:"wrap"}}>
        {OFFICES.map(o=>(
          <button key={o.id} onClick={()=>setOffId(o.id)}
            style={{padding:"8px 14px",borderRadius:99,background:offId===o.id?o.color:"#F3F4F6",color:offId===o.id?"#fff":"#4B5563",fontWeight:600,fontSize:13,transition:"all .2s"}}>
            {o.icon} {o.label}
          </button>
        ))}
      </div>

      {/* Control panel */}
      <div style={{background:"linear-gradient(135deg,#0B1F3A,#1a3a5c)",borderRadius:20,padding:22,color:"#fff",marginBottom:18}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:20,marginBottom:22,alignItems:"center"}}>
          <div>
            <div style={{fontSize:11,opacity:.5,letterSpacing:1.5,textTransform:"uppercase",marginBottom:4}}>Now Serving</div>
            <div style={{fontFamily:"DM Serif Display,serif",fontSize:52,color:"#FCD34D",lineHeight:1}}>{serving?.token||"—"}</div>
            <div style={{fontSize:13,opacity:.7,marginTop:4}}>{serving?.name} · {serving?.service}</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,minWidth:220}}>
            {[["In Queue",queue.length,"👥"],["Served",served,"✅"],["Avg Wait","24m","⏱"],["Priority",queue.filter(q=>q.priority).length,"🧓"]].map(([l,v,ic])=>(
              <div key={l} style={{background:"rgba(255,255,255,.09)",borderRadius:10,padding:"11px 12px",textAlign:"center"}}>
                <div style={{fontSize:18}}>{ic}</div>
                <div style={{fontFamily:"DM Serif Display,serif",fontSize:22,color:"#FCD34D"}}>{v}</div>
                <div style={{fontSize:10,opacity:.55,marginTop:2}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          <button onClick={callNext} style={{flex:1,minWidth:140,padding:"12px 0",background:"#0E7C6A",color:"#fff",borderRadius:99,fontWeight:700,fontSize:15,boxShadow:"0 4px 14px rgba(14,124,106,.4)"}}>▶ Call Next</button>
          <button onClick={skip} style={{padding:"12px 20px",background:"rgba(255,255,255,.12)",color:"#fff",borderRadius:99,fontWeight:600,fontSize:14,border:"1px solid rgba(255,255,255,.2)"}}>⏭ Skip</button>
          <button onClick={()=>{setQueue(makeQueue(offId));setServed(0);showToast("↺ Queue reset");}} style={{padding:"12px 20px",background:"rgba(255,255,255,.12)",color:"#fff",borderRadius:99,fontWeight:600,fontSize:14,border:"1px solid rgba(255,255,255,.2)"}}>↺ Reset</button>
          <button style={{padding:"12px 20px",background:"rgba(239,68,68,.2)",color:"#FCA5A5",borderRadius:99,fontWeight:600,fontSize:14,border:"1px solid rgba(239,68,68,.3)"}}>🔴 Close</button>
        </div>
      </div>

      {/* Queue table */}
      <div style={{background:"#fff",borderRadius:16,boxShadow:"0 4px 16px rgba(0,0,0,.08)",overflow:"hidden",marginBottom:18}}>
        <div style={{padding:"12px 18px",background:"#F9FAFB",borderBottom:"2px solid #F3F4F6",display:"grid",gridTemplateColumns:"80px 1fr 1fr 1fr 110px 70px",gap:10,fontSize:11,fontWeight:700,color:"#9CA3AF",textTransform:"uppercase",letterSpacing:.8}}>
          <span>Token</span><span>Citizen</span><span>Service</span><span>Slot</span><span>Status</span><span>Action</span>
        </div>
        {queue.slice(0,9).map(q=>(
          <div key={q.id} className="row-hover" style={{padding:"12px 18px",borderBottom:"1px solid #F3F4F6",display:"grid",gridTemplateColumns:"80px 1fr 1fr 1fr 110px 70px",gap:10,alignItems:"center",background:q.status==="serving"?"rgba(16,185,129,.03)":q.priority?"rgba(124,58,237,.02)":"#fff"}}>
            <div style={{fontFamily:"DM Serif Display,serif",fontSize:17,color:q.status==="serving"?"#0E7C6A":"#0B1F3A"}}>{q.token}</div>
            <div>
              <div style={{fontWeight:600,fontSize:13}}>{q.name}</div>
              <div style={{fontSize:11,color:"#9CA3AF"}}>{q.phone}</div>
            </div>
            <div style={{fontSize:12,color:"#4B5563"}}>{q.service}</div>
            <div style={{fontSize:12,color:"#6B7280"}}>{q.slot}</div>
            <StatusBadge status={q.status} priority={q.priority}/>
            <button onClick={()=>showToast(`📱 SMS sent to ${q.name}`)}
              style={{padding:"6px 10px",borderRadius:99,background:"rgba(59,130,246,.08)",color:"#2563EB",fontWeight:700,fontSize:12,border:"1px solid rgba(59,130,246,.18)"}}>SMS</button>
          </div>
        ))}
      </div>

      {/* Analytics row */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={{background:"#fff",borderRadius:14,padding:18,boxShadow:"0 2px 10px rgba(0,0,0,.06)"}}>
          <div style={{fontWeight:700,fontSize:14,color:"#0B1F3A",marginBottom:14}}>📊 Hourly Load</div>
          {[["9 AM",62],["10 AM",82],["11 AM",38],["12 PM",55],["2 PM",70],["3 PM",28],["4 PM",14]].map(([h,p])=>(
            <div key={h} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
              <div style={{fontSize:12,width:38,color:"#6B7280"}}>{h}</div>
              <div style={{flex:1,height:8,borderRadius:99,background:"#F3F4F6"}}>
                <div style={{height:"100%",width:`${p}%`,borderRadius:99,background:p>70?"#EF4444":p>50?"#F59E0B":"#10B981",transition:"width 1s"}}/>
              </div>
              <div style={{fontSize:12,width:28,color:"#6B7280",textAlign:"right"}}>{p}%</div>
            </div>
          ))}
        </div>
        <div style={{background:"#fff",borderRadius:14,padding:18,boxShadow:"0 2px 10px rgba(0,0,0,.06)"}}>
          <div style={{fontWeight:700,fontSize:14,color:"#0B1F3A",marginBottom:14}}>🔔 System Alerts</div>
          {[
            {t:"Counter 2 opened",time:"10:32",c:"#10B981"},
            {t:"Queue exceeded 10 persons",time:"10:47",c:"#F59E0B"},
            {t:"SMS sent to 8 citizens",time:"11:02",c:"#3B82F6"},
            {t:"Priority token added",time:"11:15",c:"#8B5CF6"},
            {t:"Avg wait exceeded 30 mins",time:"11:28",c:"#EF4444"},
            {t:"New counter requested",time:"11:42",c:"#F59E0B"},
          ].map((a,i)=>(
            <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:11}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:a.c,marginTop:5,flexShrink:0}}/>
              <div style={{flex:1,fontSize:13,color:"#374151"}}>{a.t}</div>
              <div style={{fontSize:11,color:"#9CA3AF",flexShrink:0}}>{a.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────
export default function App() {
  const [tab,setTab]=useState("home");
  const [booking,setBooking]=useState(null);
  const [notif,setNotif]=useState(2);

  function handleBook(data){
    setBooking(data);
    setNotif(n=>n+1);
    setTimeout(()=>setTab("token"),200);
  }

  return (
    <>
      <style>{css}</style>
      <div style={{minHeight:"100vh",background:"#F8F5EF"}}>
        <Header tab={tab} setTab={setTab} notif={notif}/>
        {tab==="home"  && <HomeTab onBook={handleBook}/>}
        {tab==="queue" && <QueueTab/>}
        {tab==="token" && <TokenTab booking={booking}/>}
        {tab==="admin" && <AdminTab/>}
        <footer style={{marginTop:48,padding:"22px 16px",textAlign:"center",borderTop:"1px solid #E5E7EB",background:"#fff"}}>
          <p style={{fontSize:13,color:"#9CA3AF"}}>🏛️ SmartQ Gov Portal · Tamil Nadu Digital Services · <span style={{color:"#0E7C6A",fontWeight:600}}>e-Governance Initiative</span></p>
          <p style={{fontSize:12,color:"#9CA3AF",marginTop:4}}>Helpline: 1800-XXX-XXXX (Toll Free) · Mon–Sat 9 AM – 6 PM</p>
        </footer>
      </div>
    </>
  );
}
