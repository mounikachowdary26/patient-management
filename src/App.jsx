import { useState, useEffect, useRef, createContext, useContext } from "react";

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const styleEl = document.createElement("style");
styleEl.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Cormorant+Garamond:wght@400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: 'DM Sans', sans-serif; background: #f0f4f8; color: #1a2332; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #f0f4f8; }
  ::-webkit-scrollbar-thumb { background: #0d9488; border-radius: 3px; }

  @keyframes fadeUp   { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes slideIn  { from { transform:translateX(-20px); opacity:0; } to { transform:translateX(0); opacity:1; } }
  @keyframes float    { 0%,100% { transform:translateY(0px); } 50% { transform:translateY(-12px); } }
  @keyframes pulse    { 0%,100% { opacity:1; } 50% { opacity:0.55; } }
  @keyframes bgPan    { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }

  .fade-up   { animation: fadeUp  0.6s cubic-bezier(.22,1,.36,1) forwards; }
  .fade-in   { animation: fadeIn  0.4s ease forwards; }
  .slide-in  { animation: slideIn 0.3s ease forwards; }
  .floating  { animation: float   4s ease-in-out infinite; }

  .hero-bg {
    background: linear-gradient(135deg, #0f172a 0%, #0d4a42 40%, #0f766e 75%, #134e4a 100%);
    background-size: 300% 300%;
    animation: bgPan 12s ease infinite;
  }

  .glass {
    background: rgba(255,255,255,0.07);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(255,255,255,0.12);
  }

  .service-card:hover { transform: translateY(-6px); box-shadow: 0 20px 48px rgba(13,148,136,0.18) !important; }
  .doctor-card:hover  { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(0,0,0,0.14) !important; }

  .nav-link {
    position: relative; cursor: pointer; font-size: 14px; font-weight: 500;
    color: rgba(255,255,255,0.75); transition: color 0.2s; padding: 4px 0;
    text-decoration: none;
  }
  .nav-link::after {
    content:''; position:absolute; bottom:-2px; left:0; width:0; height:2px;
    background:#5eead4; transition:width 0.25s; border-radius:2px;
  }
  .nav-link:hover { color:#fff; }
  .nav-link:hover::after { width:100%; }
`;
document.head.appendChild(styleEl);

// ─── COLORS ──────────────────────────────────────────────────────────────────
const C = {
  teal: "#0d9488", tealDark: "#0f766e", tealLight: "#ccfbf1",
  blue: "#3b82f6", blueDark: "#2563eb", blueLight: "#dbeafe",
  green: "#22c55e", greenLight: "#dcfce7",
  amber: "#f59e0b", amberLight: "#fef3c7",
  red: "#ef4444", redLight: "#fee2e2",
  purple: "#8b5cf6", purpleLight: "#ede9fe",
  bg: "#f0f4f8", card: "#ffffff", sidebar: "#0f172a",
  text: "#1a2332", textMuted: "#64748b", border: "#e2e8f0",
  dark: "#0f172a",
};

// ─── CONTEXT ─────────────────────────────────────────────────────────────────
const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const DOCTORS = [
  { id:1, name:"Dr. Sarah Mitchell", dept:"Cardiology",  qual:"MD, FACC",  exp:"12 years", days:"Mon-Fri", time:"9AM-5PM",  avatar:"SM", color:C.teal   },
  { id:2, name:"Dr. James Okonkwo",  dept:"Neurology",   qual:"MD, PhD",   exp:"8 years",  days:"Mon-Thu", time:"10AM-4PM", avatar:"JO", color:C.blue   },
  { id:3, name:"Dr. Priya Sharma",   dept:"Pediatrics",  qual:"MD, FAAP",  exp:"15 years", days:"Tue-Sat", time:"8AM-3PM",  avatar:"PS", color:C.purple },
  { id:4, name:"Dr. Liam Nguyen",    dept:"Orthopedics", qual:"MS Ortho",  exp:"10 years", days:"Mon-Fri", time:"11AM-6PM", avatar:"LN", color:C.amber  },
  { id:5, name:"Dr. Amara Diallo",   dept:"Dermatology", qual:"MD, FAAD",  exp:"9 years",  days:"Wed-Sat", time:"9AM-4PM",  avatar:"AD", color:C.green  },
  { id:6, name:"Dr. Wei Chen",       dept:"Oncology",    qual:"MD, PhD",   exp:"18 years", days:"Mon-Fri", time:"10AM-5PM", avatar:"WC", color:C.red    },
];

const PATIENTS = [
  { id:"P001", name:"Alice Johnson", age:34, phone:"555-0101", email:"alice@email.com", status:"Active",   dob:"1990-03-15", gender:"Female", address:"123 Oak St, NY"   },
  { id:"P002", name:"Bob Williams",  age:52, phone:"555-0102", email:"bob@email.com",   status:"Active",   dob:"1972-07-22", gender:"Male",   address:"456 Pine Ave, CA" },
  { id:"P003", name:"Carol Davis",   age:28, phone:"555-0103", email:"carol@email.com", status:"Inactive", dob:"1996-11-08", gender:"Female", address:"789 Elm Rd, TX"   },
  { id:"P004", name:"David Lee",     age:61, phone:"555-0104", email:"david@email.com", status:"Active",   dob:"1963-05-30", gender:"Male",   address:"321 Maple Dr, FL" },
  { id:"P005", name:"Emma Torres",   age:45, phone:"555-0105", email:"emma@email.com",  status:"Active",   dob:"1979-09-14", gender:"Female", address:"654 Cedar Ln, WA" },
];

const APPOINTMENTS = [
  { id:"A001", patient:"Alice Johnson", patientId:"P001", doctor:"Dr. Sarah Mitchell", dept:"Cardiology",  date:"2026-03-15", time:"10:00 AM", status:"Confirmed", reason:"Chest pain follow-up" },
  { id:"A002", patient:"Bob Williams",  patientId:"P002", doctor:"Dr. James Okonkwo",  dept:"Neurology",   date:"2026-03-16", time:"2:00 PM",  status:"Pending",   reason:"Headache evaluation" },
  { id:"A003", patient:"Carol Davis",   patientId:"P003", doctor:"Dr. Priya Sharma",   dept:"Pediatrics",  date:"2026-03-17", time:"11:00 AM", status:"Cancelled", reason:"Annual checkup" },
  { id:"A004", patient:"David Lee",     patientId:"P004", doctor:"Dr. Liam Nguyen",    dept:"Orthopedics", date:"2026-03-18", time:"3:30 PM",  status:"Confirmed", reason:"Knee pain" },
  { id:"A005", patient:"Emma Torres",   patientId:"P005", doctor:"Dr. Sarah Mitchell", dept:"Cardiology",  date:"2026-03-20", time:"9:00 AM",  status:"Pending",   reason:"Hypertension review" },
];

const MEDICAL_RECORDS = [
  { id:"MR001", patientId:"P001", patient:"Alice Johnson", doctor:"Dr. Sarah Mitchell", date:"2026-02-10", diagnosis:"Hypertension Stage 1",   prescription:"Lisinopril 10mg daily",  notes:"Monitor BP weekly. Low-sodium diet recommended.", type:"Diagnosis"   },
  { id:"MR002", patientId:"P001", patient:"Alice Johnson", doctor:"Dr. Sarah Mitchell", date:"2026-01-20", diagnosis:"Routine Cardiac Checkup", prescription:"Continue current meds",  notes:"ECG normal. No concerns.",                         type:"Lab Result"  },
  { id:"MR003", patientId:"P002", patient:"Bob Williams",  doctor:"Dr. James Okonkwo",  date:"2026-02-28", diagnosis:"Migraine - Chronic",      prescription:"Sumatriptan 50mg PRN",   notes:"Avoid triggers. Sleep hygiene discussed.",          type:"Prescription"},
];

const NOTIFICATIONS = [
  { id:1, type:"appointment", msg:"Appointment confirmed for March 15 with Dr. Mitchell", time:"2 hours ago", read:false },
  { id:2, type:"report",      msg:"New lab results available from February 10",           time:"1 day ago",   read:false },
  { id:3, type:"reminder",    msg:"Reminder: Take Lisinopril 10mg today",                 time:"3 days ago",  read:true  },
  { id:4, type:"message",     msg:"Dr. Mitchell has sent you a message",                  time:"1 week ago",  read:true  },
];

const SERVICES = [
  { icon:"❤️", title:"Cardiology",  desc:"Advanced cardiac care with state-of-the-art diagnostics and interventional procedures.",      color:C.red    },
  { icon:"🧠", title:"Neurology",   desc:"Comprehensive neurological evaluation and treatment for brain, spine and nerve disorders.",    color:C.purple },
  { icon:"🦴", title:"Orthopedics", desc:"Expert bone, joint and muscle care from sports injuries to joint replacement surgery.",        color:C.amber  },
  { icon:"👶", title:"Pediatrics",  desc:"Compassionate healthcare for infants, children and adolescents from birth through teen years.",color:C.teal   },
  { icon:"🔬", title:"Oncology",    desc:"Cutting-edge cancer diagnostics and personalised treatment plans backed by latest research.",  color:C.blue   },
  { icon:"🌿", title:"Dermatology", desc:"Skin, hair and nail care including medical, surgical and cosmetic dermatology services.",      color:C.green  },
];

const TESTIMONIALS = [
  { name:"Rachel S.", role:"Patient since 2021", text:"The portal made managing my appointments so simple. Dr. Mitchell is incredible — I always feel heard and cared for.", rating:5 },
  { name:"Thomas K.", role:"Patient since 2020", text:"Booking, rescheduling, accessing my records — everything is right there. This is what modern healthcare should look like.", rating:5 },
  { name:"Lily R.",   role:"Patient since 2023", text:"The staff is wonderful and the facility is spotless. The online portal saves me so much time every single visit.", rating:5 },
];

// ─── SHARED UI ────────────────────────────────────────────────────────────────
const Badge = ({ label, color=C.teal }) => (
  <span style={{ background:color+"20", color, border:`1px solid ${color}40`, borderRadius:20, padding:"3px 10px", fontSize:12, fontWeight:600, display:"inline-block", whiteSpace:"nowrap" }}>{label}</span>
);
const statusColor = s => ({ Confirmed:C.green, Active:C.green, Pending:C.amber, Cancelled:C.red, Inactive:C.red }[s] || C.textMuted);

const Card = ({ children, style:s={}, onClick, className="" }) => (
  <div onClick={onClick} className={className} style={{ background:C.card, borderRadius:16, padding:24, boxShadow:"0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)", border:`1px solid ${C.border}`, cursor:onClick?"pointer":"default", transition:"box-shadow 0.25s, transform 0.25s", ...s }}
    onMouseEnter={e=>{ if(onClick){ e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,0.12)"; e.currentTarget.style.transform="translateY(-2px)"; }}}
    onMouseLeave={e=>{ if(onClick){ e.currentTarget.style.boxShadow="0 1px 3px rgba(0,0,0,0.08)"; e.currentTarget.style.transform="none"; }}}
  >{children}</div>
);

const Btn = ({ children, onClick, variant="primary", size="md", style:s={}, disabled }) => {
  const base = { border:"none", borderRadius:10, fontFamily:"inherit", fontWeight:600, cursor:disabled?"not-allowed":"pointer", display:"inline-flex", alignItems:"center", gap:6, transition:"all 0.2s", opacity:disabled?0.5:1, fontSize:size==="sm"?13:size==="lg"?16:14, padding:size==="sm"?"7px 14px":size==="lg"?"14px 28px":"10px 20px" };
  const variants = { primary:{background:C.teal,color:"#fff"}, secondary:{background:C.blueLight,color:C.blueDark}, danger:{background:C.redLight,color:C.red}, ghost:{background:"transparent",color:C.textMuted,border:`1px solid ${C.border}`}, success:{background:C.greenLight,color:"#15803d"}, dark:{background:C.dark,color:"#fff"}, outline:{background:"transparent",color:C.teal,border:`2px solid ${C.teal}`} };
  return <button style={{...base,...variants[variant],...s}} onClick={onClick} disabled={disabled} onMouseEnter={e=>!disabled&&(e.currentTarget.style.filter="brightness(0.88)")} onMouseLeave={e=>(e.currentTarget.style.filter="none")}>{children}</button>;
};

const Input = ({ label, value, onChange, type="text", placeholder, required, options }) => (
  <div style={{ marginBottom:16 }}>
    {label && <label style={{ display:"block", fontSize:13, fontWeight:600, color:C.textMuted, marginBottom:6 }}>{label}{required&&<span style={{color:C.red}}> *</span>}</label>}
    {options ? (
      <select value={value} onChange={e=>onChange(e.target.value)} style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, background:"#fff", fontFamily:"inherit", color:C.text, outline:"none", appearance:"none" }}>
        <option value="">Select {label}</option>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
    ) : (
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, fontFamily:"inherit", color:C.text, outline:"none", transition:"border-color 0.2s" }}
        onFocus={e=>(e.target.style.borderColor=C.teal)} onBlur={e=>(e.target.style.borderColor=C.border)}
      />
    )}
  </div>
);

const Avatar = ({ initials, color=C.teal, size=40 }) => (
  <div style={{ width:size, height:size, borderRadius:size/2, background:color+"25", border:`2px solid ${color}50`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:size*0.35, color, flexShrink:0 }}>{initials}</div>
);

const StatCard = ({ icon, label, value, color, sub }) => (
  <Card>
    <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
      <div>
        <p style={{ fontSize:13, color:C.textMuted, fontWeight:500, marginBottom:8 }}>{label}</p>
        <p style={{ fontSize:32, fontWeight:700, color:C.text, lineHeight:1 }}>{value}</p>
        {sub&&<p style={{ fontSize:12, color:C.green, marginTop:6, fontWeight:500 }}>{sub}</p>}
      </div>
      <div style={{ width:48, height:48, borderRadius:14, background:color+"20", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{icon}</div>
    </div>
  </Card>
);

const Modal = ({ title, children, onClose, width=520 }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:2000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }} onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div className="fade-in" style={{ background:"#fff", borderRadius:20, padding:32, width:"100%", maxWidth:width, maxHeight:"90vh", overflow:"auto", boxShadow:"0 20px 60px rgba(0,0,0,0.2)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h3 style={{ fontSize:20, fontWeight:700 }}>{title}</h3>
        <button onClick={onClose} style={{ border:"none", background:C.border, borderRadius:8, width:32, height:32, cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center" }}>×</button>
      </div>
      {children}
    </div>
  </div>
);

const Table = ({ columns, rows, emptyMsg="No records found" }) => (
  <div style={{ overflow:"auto" }}>
    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
      <thead>
        <tr style={{ background:"#f8fafc" }}>
          {columns.map(c=><th key={c} style={{ padding:"12px 16px", textAlign:"left", fontWeight:600, color:C.textMuted, fontSize:12, textTransform:"uppercase", letterSpacing:0.5, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap" }}>{c}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.length===0
          ? <tr><td colSpan={columns.length} style={{ textAlign:"center", padding:40, color:C.textMuted }}>{emptyMsg}</td></tr>
          : rows.map((row,i)=>(
            <tr key={i} style={{ borderBottom:`1px solid ${C.border}` }} onMouseEnter={e=>(e.currentTarget.style.background="#f8fafc")} onMouseLeave={e=>(e.currentTarget.style.background="transparent")}>
              {row.map((cell,j)=><td key={j} style={{ padding:"14px 16px", verticalAlign:"middle" }}>{cell}</td>)}
            </tr>
          ))
        }
      </tbody>
    </table>
  </div>
);

// ─── ANIMATED COUNTER ─────────────────────────────────────────────────────────
const AnimCounter = ({ target, suffix="" }) => {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let cur = 0; const step = target / 60;
        const t = setInterval(() => { cur += step; if (cur >= target) { setVal(target); clearInterval(t); } else setVal(Math.floor(cur)); }, 20);
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
};

// ═══════════════════════════════════════════════════════════════════════════════
// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const LandingPage = () => {
  const { setPage } = useApp();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior:"smooth" });

  const Blob = ({ style:s }) => <div style={{ position:"absolute", borderRadius:"50%", filter:"blur(80px)", opacity:0.18, pointerEvents:"none", ...s }} />;

  return (
    <div style={{ background:"#fff", color:C.dark }}>

      {/* ── NAVBAR ── */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:1000, padding:"0 5%", height:68, display:"flex", alignItems:"center", justifyContent:"space-between", background:scrolled?"rgba(15,23,42,0.97)":"transparent", backdropFilter:scrolled?"blur(16px)":"none", borderBottom:scrolled?"1px solid rgba(255,255,255,0.08)":"none", transition:"all 0.35s" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:C.teal, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🏥</div>
          <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:22, fontWeight:700, color:"#fff", letterSpacing:0.3 }}>MediCare</span>
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:4 }}>HOSPITAL</span>
        </div>
        <div style={{ display:"flex", gap:32, alignItems:"center" }}>
          {[["Home","hero"],["Services","services"],["Doctors","doctors"],["About","about"],["Contact","contact"]].map(([label,id])=>(
            <span key={id} className="nav-link" onClick={()=>scrollTo(id)}>{label}</span>
          ))}
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <Btn variant="outline" size="sm" onClick={()=>setPage("login")} style={{ borderColor:"rgba(255,255,255,0.3)", color:"#fff" }}>Sign In</Btn>
          <Btn size="sm" onClick={()=>setPage("register")}>Get Started</Btn>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section id="hero" className="hero-bg" style={{ minHeight:"100vh", display:"flex", alignItems:"center", position:"relative", overflow:"hidden", padding:"120px 5% 80px" }}>
        <Blob style={{ width:600, height:600, background:C.teal, top:-200, right:-100 }} />
        <Blob style={{ width:400, height:400, background:"#3b82f6", bottom:-100, left:-80 }} />
        <div style={{ position:"absolute", inset:0, backgroundImage:"radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize:"36px 36px", pointerEvents:"none" }} />

        <div style={{ position:"relative", zIndex:1, maxWidth:1200, margin:"0 auto", width:"100%", display:"grid", gridTemplateColumns:"1fr 1fr", gap:64, alignItems:"center" }}>
          <div>
            <div className="fade-up" style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(13,148,136,0.2)", border:"1px solid rgba(94,234,212,0.3)", borderRadius:50, padding:"6px 16px", marginBottom:28 }}>
              <span style={{ width:6, height:6, borderRadius:3, background:"#5eead4", animation:"pulse 2s infinite" }} />
              <span style={{ fontSize:12, color:"#5eead4", fontWeight:600, letterSpacing:0.8 }}>TRUSTED BY 50,000+ PATIENTS</span>
            </div>
            <h1 className="fade-up" style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:64, fontWeight:700, color:"#fff", lineHeight:1.08, marginBottom:24, animationDelay:"0.1s" }}>
              Your Health,<br />
              <span style={{ background:"linear-gradient(135deg, #5eead4, #38bdf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Our Priority.</span>
            </h1>
            <p className="fade-up" style={{ fontSize:18, color:"rgba(255,255,255,0.65)", lineHeight:1.7, marginBottom:36, maxWidth:460, animationDelay:"0.2s" }}>
              World-class healthcare delivered with compassion. Book appointments, access records, and connect with top specialists — all in one seamless portal.
            </p>
            <div className="fade-up" style={{ display:"flex", gap:14, flexWrap:"wrap", animationDelay:"0.3s" }}>
              <Btn size="lg" onClick={()=>setPage("register")} style={{ background:"linear-gradient(135deg, #0d9488, #0369a1)", boxShadow:"0 8px 32px rgba(13,148,136,0.4)" }}>📅 Book Appointment</Btn>
              <Btn variant="ghost" size="lg" onClick={()=>scrollTo("services")} style={{ borderColor:"rgba(255,255,255,0.25)", color:"#fff", border:"1.5px solid rgba(255,255,255,0.25)" }}>Explore Services →</Btn>
            </div>
            <div className="fade-up" style={{ display:"flex", gap:28, marginTop:48, animationDelay:"0.4s" }}>
              {[["✅","NABH Accredited"],["🏆","25 Years of Excellence"],["🌍","Available 24/7"]].map(([icon,label])=>(
                <div key={label} style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span>{icon}</span>
                  <span style={{ fontSize:12, color:"rgba(255,255,255,0.55)", fontWeight:500 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Floating hero card */}
          <div className="fade-up" style={{ position:"relative", height:480, animationDelay:"0.25s" }}>
            <div className="glass floating" style={{ position:"absolute", top:"8%", left:"8%", right:"8%", borderRadius:24, padding:28 }}>
              <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:20 }}>
                <div style={{ width:48, height:48, borderRadius:16, background:"rgba(13,148,136,0.3)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>🩺</div>
                <div>
                  <p style={{ color:"#fff", fontWeight:700, fontSize:16 }}>Next Available Slot</p>
                  <p style={{ color:"rgba(255,255,255,0.5)", fontSize:13 }}>Dr. Sarah Mitchell · Cardiology</p>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
                {["9:00 AM","10:30 AM","2:00 PM"].map((t,i)=>(
                  <div key={t} style={{ background:i===1?"rgba(13,148,136,0.5)":"rgba(255,255,255,0.08)", borderRadius:10, padding:"10px 0", textAlign:"center", border:i===1?"1px solid rgba(94,234,212,0.4)":"1px solid transparent" }}>
                    <p style={{ color:"#fff", fontSize:13, fontWeight:600 }}>{t}</p>
                    <p style={{ color:"rgba(255,255,255,0.45)", fontSize:11 }}>Today</p>
                  </div>
                ))}
              </div>
              <Btn style={{ width:"100%", justifyContent:"center", marginTop:16, background:"rgba(13,148,136,0.6)", color:"#fff" }} onClick={()=>setPage("register")}>Book This Slot</Btn>
            </div>
            <div className="glass" style={{ position:"absolute", bottom:"14%", right:"-4%", borderRadius:16, padding:"12px 18px", display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ display:"flex" }}>
                {["#0d9488","#3b82f6","#8b5cf6"].map((c,i)=>(
                  <div key={i} style={{ width:26, height:26, borderRadius:13, background:c+"60", border:"2px solid rgba(255,255,255,0.2)", marginLeft:i>0?-8:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:"#fff", fontWeight:700 }}>{["AJ","BW","CD"][i]}</div>
                ))}
              </div>
              <div>
                <p style={{ color:"#fff", fontSize:12, fontWeight:600 }}>128 patients</p>
                <p style={{ color:"rgba(255,255,255,0.5)", fontSize:11 }}>online today</p>
              </div>
            </div>
            <div className="glass" style={{ position:"absolute", top:"6%", right:"-6%", borderRadius:16, padding:"12px 18px" }}>
              <p style={{ color:"#fbbf24", fontSize:20, marginBottom:2 }}>★★★★★</p>
              <p style={{ color:"#fff", fontSize:13, fontWeight:700 }}>4.9 / 5.0</p>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:11 }}>2,400+ reviews</p>
            </div>
          </div>
        </div>

        <div style={{ position:"absolute", bottom:32, left:"50%", transform:"translateX(-50%)", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)", letterSpacing:1.5 }}>SCROLL</span>
          <div style={{ width:1, height:40, background:"linear-gradient(to bottom, rgba(255,255,255,0.4), transparent)" }} />
        </div>
      </section>

      {/* ── STATS ── */}
      <section id="about" style={{ background:C.teal, padding:"64px 5%" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:32 }}>
          {[
            { num:50000, suffix:"+",    label:"Happy Patients",       icon:"👥" },
            { num:120,   suffix:"+",    label:"Expert Doctors",        icon:"🩺" },
            { num:25,    suffix:" yrs", label:"Years of Service",      icon:"🏆" },
            { num:98,    suffix:"%",    label:"Patient Satisfaction",  icon:"⭐" },
          ].map(s=>(
            <div key={s.label} style={{ textAlign:"center" }}>
              <div style={{ fontSize:32, marginBottom:8 }}>{s.icon}</div>
              <p style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:48, fontWeight:700, color:"#fff", lineHeight:1 }}>
                <AnimCounter target={s.num} suffix={s.suffix} />
              </p>
              <p style={{ color:"rgba(255,255,255,0.7)", fontSize:14, marginTop:6, fontWeight:500 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" style={{ padding:"96px 5%", background:"#f8fafc" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:56 }}>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:2, color:C.teal, textTransform:"uppercase" }}>What We Offer</span>
            <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:48, fontWeight:700, color:C.dark, margin:"12px 0 16px" }}>World-Class Medical Services</h2>
            <p style={{ color:C.textMuted, fontSize:16, maxWidth:520, margin:"0 auto", lineHeight:1.7 }}>Comprehensive care across all specialties, delivered by the region's leading medical professionals.</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(320px,1fr))", gap:24 }}>
            {SERVICES.map(s=>(
              <div key={s.title} className="service-card" style={{ background:"#fff", borderRadius:20, padding:32, border:`1px solid ${C.border}`, transition:"all 0.3s", cursor:"pointer" }}>
                <div style={{ width:60, height:60, borderRadius:18, background:s.color+"15", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, marginBottom:20 }}>{s.icon}</div>
                <h3 style={{ fontSize:20, fontWeight:700, marginBottom:10 }}>{s.title}</h3>
                <p style={{ color:C.textMuted, fontSize:14, lineHeight:1.75 }}>{s.desc}</p>
                <div style={{ marginTop:20, color:s.color, fontSize:13, fontWeight:600 }}>Learn more →</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DOCTORS ── */}
      <section id="doctors" style={{ padding:"96px 5%", background:"#fff" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:56 }}>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:2, color:C.teal, textTransform:"uppercase" }}>Meet The Team</span>
            <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:48, fontWeight:700, color:C.dark, margin:"12px 0 16px" }}>Our Expert Physicians</h2>
            <p style={{ color:C.textMuted, fontSize:16, maxWidth:480, margin:"0 auto" }}>Board-certified specialists committed to delivering the highest standard of patient care.</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(290px,1fr))", gap:24 }}>
            {DOCTORS.map(d=>(
              <div key={d.id} className="doctor-card" style={{ background:"#fff", borderRadius:20, padding:28, border:`1px solid ${C.border}`, transition:"all 0.3s", cursor:"pointer", textAlign:"center" }}>
                <div style={{ width:80, height:80, borderRadius:24, background:d.color+"20", border:`3px solid ${d.color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, fontWeight:700, color:d.color, margin:"0 auto 16px" }}>{d.avatar}</div>
                <h3 style={{ fontSize:17, fontWeight:700, marginBottom:6 }}>{d.name}</h3>
                <Badge label={d.dept} color={d.color} />
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:16, textAlign:"left" }}>
                  {[["🎓",d.qual],["⏳",d.exp],["📅",d.days],["🕐",d.time]].map(([icon,val])=>(
                    <div key={val} style={{ background:"#f8fafc", borderRadius:10, padding:"9px 12px" }}>
                      <p style={{ fontSize:12, color:C.textMuted }}>{icon} {val}</p>
                    </div>
                  ))}
                </div>
                <Btn style={{ width:"100%", justifyContent:"center", marginTop:16 }} size="sm" onClick={()=>setPage("register")}>Book Appointment</Btn>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding:"80px 5%", background:"#f8fafc" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:48 }}>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:2, color:C.teal, textTransform:"uppercase" }}>What Patients Say</span>
            <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:44, fontWeight:700, color:C.dark, margin:"12px 0" }}>Stories of Care & Recovery</h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px,1fr))", gap:24 }}>
            {TESTIMONIALS.map(t=>(
              <div key={t.name} style={{ background:"#fff", borderRadius:20, padding:28, border:`1px solid ${C.border}` }}>
                <p style={{ color:"#fbbf24", fontSize:20, marginBottom:16 }}>{"★".repeat(t.rating)}</p>
                <p style={{ color:C.textMuted, fontSize:15, lineHeight:1.8, marginBottom:20, fontStyle:"italic" }}>"{t.text}"</p>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ width:40, height:40, borderRadius:12, background:C.tealLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:700, color:C.teal }}>{t.name[0]}</div>
                  <div>
                    <p style={{ fontWeight:700, fontSize:14 }}>{t.name}</p>
                    <p style={{ fontSize:12, color:C.textMuted }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PORTAL CTA ── */}
      <section style={{ padding:"80px 5%", background:C.dark, position:"relative", overflow:"hidden" }}>
        <Blob style={{ width:500, height:500, background:C.teal, top:-200, right:-100 }} />
        <div style={{ maxWidth:800, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
          <span style={{ fontSize:12, fontWeight:700, letterSpacing:2, color:"#5eead4", textTransform:"uppercase" }}>Patient Portal</span>
          <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:48, fontWeight:700, color:"#fff", margin:"16px 0 20px" }}>Your Health Records,<br />Always Within Reach</h2>
          <p style={{ color:"rgba(255,255,255,0.6)", fontSize:16, lineHeight:1.8, marginBottom:40, maxWidth:560, margin:"0 auto 40px" }}>Register once and get instant access to appointments, medical records, prescriptions and doctor messages — all secured and private.</p>
          <div style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap" }}>
            <Btn size="lg" onClick={()=>setPage("register")} style={{ background:"linear-gradient(135deg,#0d9488,#0369a1)", boxShadow:"0 8px 32px rgba(13,148,136,0.4)" }}>Create Free Account →</Btn>
            <Btn size="lg" variant="ghost" onClick={()=>setPage("login")} style={{ borderColor:"rgba(255,255,255,0.25)", color:"#fff", border:"1.5px solid rgba(255,255,255,0.3)" }}>Sign In to Portal</Btn>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" style={{ padding:"80px 5%", background:"#fff" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:64, alignItems:"start" }}>
          <div>
            <span style={{ fontSize:12, fontWeight:700, letterSpacing:2, color:C.teal, textTransform:"uppercase" }}>Get In Touch</span>
            <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:44, fontWeight:700, color:C.dark, margin:"14px 0 20px" }}>We're Here to Help</h2>
            <p style={{ color:C.textMuted, lineHeight:1.8, marginBottom:36 }}>Whether you have a question about our services, need to reach a department, or want to schedule a visit — our team is ready for you.</p>
            <div style={{ display:"grid", gap:16 }}>
              {[
                ["📍","Address","1200 Healthcare Blvd, Medical District, NY 10001"],
                ["📞","Phone","(555) 800-CARE · Emergency: 911"],
                ["📧","Email","contact@medicare-hospital.com"],
                ["🕐","Hours","Emergency: 24/7 · Outpatient: Mon-Sat 8AM–8PM"],
              ].map(([icon,label,val])=>(
                <div key={label} style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                  <div style={{ width:42, height:42, borderRadius:12, background:C.tealLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{icon}</div>
                  <div>
                    <p style={{ fontWeight:700, fontSize:14, marginBottom:2 }}>{label}</p>
                    <p style={{ color:C.textMuted, fontSize:13 }}>{val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background:"#f8fafc", borderRadius:24, padding:36, border:`1px solid ${C.border}` }}>
            <h3 style={{ fontWeight:700, fontSize:20, marginBottom:24 }}>Send a Message</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <Input label="First Name" value="" onChange={()=>{}} placeholder="John" />
              <Input label="Last Name"  value="" onChange={()=>{}} placeholder="Doe" />
            </div>
            <Input label="Email"   value="" onChange={()=>{}} type="email" placeholder="john@email.com" />
            <Input label="Subject" value="" onChange={()=>{}} options={["Appointment Inquiry","Medical Records","Billing","General Question","Emergency"]} />
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:C.textMuted, marginBottom:6 }}>Message</label>
              <textarea placeholder="How can we help you?" rows={4} style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, fontFamily:"inherit", resize:"vertical", outline:"none" }}
                onFocus={e=>(e.target.style.borderColor=C.teal)} onBlur={e=>(e.target.style.borderColor=C.border)} />
            </div>
            <Btn style={{ width:"100%", justifyContent:"center", padding:"12px 0" }}>Send Message ✉️</Btn>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background:C.dark, padding:"56px 5% 28px" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:48, marginBottom:48 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:C.teal, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🏥</div>
                <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:22, fontWeight:700, color:"#fff" }}>MediCare Hospital</span>
              </div>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:14, lineHeight:1.8, maxWidth:280 }}>Delivering compassionate, world-class healthcare to every patient since 2001. Your wellbeing is our mission.</p>
            </div>
            {[
              { title:"Services", items:["Cardiology","Neurology","Pediatrics","Orthopedics","Oncology","Dermatology"] },
              { title:"Portal",   items:["Patient Login","Book Appointment","Medical Records","Notifications","My Profile"] },
              { title:"Hospital", items:["About Us","Our Doctors","Careers","News & Events","Privacy Policy"] },
            ].map(col=>(
              <div key={col.title}>
                <p style={{ color:"#fff", fontWeight:700, marginBottom:16, fontSize:15 }}>{col.title}</p>
                {col.items.map(item=>(
                  <p key={item} style={{ color:"rgba(255,255,255,0.45)", fontSize:13, marginBottom:10, cursor:"pointer", transition:"color 0.2s" }}
                    onMouseEnter={e=>(e.target.style.color=C.tealLight)} onMouseLeave={e=>(e.target.style.color="rgba(255,255,255,0.45)")}
                  >{item}</p>
                ))}
              </div>
            ))}
          </div>
          <div style={{ borderTop:"1px solid rgba(255,255,255,0.08)", paddingTop:24, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
            <p style={{ color:"rgba(255,255,255,0.3)", fontSize:13 }}>© 2026 MediCare Hospital. All rights reserved.</p>
            <p style={{ color:"rgba(255,255,255,0.3)", fontSize:13 }}>NABH Accredited · ISO 9001:2015 Certified</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const LoginPage = () => {
  const { attemptLogin, login, setPage } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (!email || !password) { setError("Please fill all fields"); return; }
    const user = attemptLogin({ email, password, role });
    if (user) {
      login(user);
    } else {
      setError("Invalid credentials. Make sure you register or use one of the demo accounts below.");
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(135deg, ${C.tealDark} 0%, #0f172a 100%)`, display:"flex", alignItems:"center", justifyContent:"center", padding:16, position:"relative" }}>
      <div style={{ position:"absolute", top:20, left:24 }}>
        <Btn variant="ghost" size="sm" onClick={()=>setPage("home")} style={{ borderColor:"rgba(255,255,255,0.25)", color:"#fff" }}>← Back to Home</Btn>
      </div>
      <div className="fade-in" style={{ width:"100%", maxWidth:440 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:40, marginBottom:12 }}>🏥</div>
          <h1 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:32, fontWeight:700, color:"#fff", marginBottom:8 }}>MediCare Portal</h1>
          <p style={{ color:"rgba(255,255,255,0.6)", fontSize:14 }}>Sign in to your account</p>
        </div>
        <Card style={{ padding:32 }}>
          <div style={{ display:"flex", gap:8, marginBottom:24, background:"#f0f4f8", borderRadius:12, padding:4 }}>
            {["patient","doctor","admin"].map(r=>(
              <button key={r} onClick={()=>setRole(r)} style={{ flex:1, padding:"8px 0", borderRadius:9, border:"none", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"inherit", background:role===r?C.teal:"transparent", color:role===r?"#fff":C.textMuted, transition:"all 0.2s", textTransform:"capitalize" }}>{r}</button>
            ))}
          </div>
          <Input label="Email Address" value={email} onChange={setEmail} type="email" placeholder="your@email.com" required />
          <Input label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••••" required />
          {error && <div style={{ background:C.redLight, color:C.red, padding:"10px 14px", borderRadius:10, fontSize:13, marginBottom:16 }}>{error}</div>}
          <Btn onClick={handleLogin} style={{ width:"100%", justifyContent:"center", padding:"12px 0", fontSize:15 }}>Sign In →</Btn>
          <div style={{ textAlign:"center", marginTop:16 }}>
            <span style={{ fontSize:13, color:C.textMuted }}>New patient? </span>
            <span onClick={()=>setPage("register")} style={{ fontSize:13, color:C.teal, cursor:"pointer", fontWeight:600 }}>Register here</span>
          </div>
          <div style={{ marginTop:20, padding:14, background:"#f8fafc", borderRadius:12, fontSize:12, color:C.textMuted }}>
            <strong style={{ display:"block", marginBottom:6, color:C.text }}>Demo Accounts:</strong>
            Patient: alice@email.com / patient123<br />
            Doctor: doctor@hospital.com / doctor123<br />
            Admin: admin@hospital.com / admin123
          </div>
        </Card>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const { setPage, login, registerUser, users } = useApp();
  const [form, setForm] = useState({ firstName:"", lastName:"", email:"", phone:"", password:"", dob:"", gender:"", address:"" });
  const [success, setSuccess] = useState(false);
  const set = k => v => setForm(f=>({...f,[k]:v}));
  const handleSubmit = () => {
    if (!form.firstName || !form.email || !form.password) return;
    // construct a simple patient id based on existing patient users
    const patientCount = users.filter(u => u.role === "patient").length;
    const patientId = `P${String(patientCount + 1).padStart(3, "0")}`;
    const newUser = {
      role: "patient",
      email: form.email,
      password: form.password,
      name: `${form.firstName} ${form.lastName}`,
      initials: (form.firstName[0] + (form.lastName[0] || "")).toUpperCase(),
      patientId,
    };
    registerUser(newUser);
    setSuccess(true);
    setTimeout(() => login(newUser), 1500);
  };
  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(135deg, ${C.tealDark} 0%, #0f172a 100%)`, display:"flex", alignItems:"center", justifyContent:"center", padding:16, position:"relative" }}>
      <div style={{ position:"absolute", top:20, left:24 }}>
        <Btn variant="ghost" size="sm" onClick={()=>setPage("home")} style={{ borderColor:"rgba(255,255,255,0.25)", color:"#fff" }}>← Back to Home</Btn>
      </div>
      <div className="fade-in" style={{ width:"100%", maxWidth:560 }}>
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ fontSize:36, marginBottom:8 }}>🏥</div>
          <h1 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:28, fontWeight:700, color:"#fff" }}>Create Your Account</h1>
        </div>
        <Card style={{ padding:32 }}>
          {success ? (
            <div style={{ textAlign:"center", padding:"32px 0" }}>
              <div style={{ fontSize:64, marginBottom:16 }}>✅</div>
              <h3 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>Registration Successful!</h3>
              <p style={{ color:C.textMuted }}>Redirecting to your dashboard...</p>
            </div>
          ) : (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <Input label="First Name" value={form.firstName} onChange={set("firstName")} placeholder="John" required />
                <Input label="Last Name"  value={form.lastName}  onChange={set("lastName")}  placeholder="Doe" />
              </div>
              <Input label="Email"    value={form.email}    onChange={set("email")}    type="email"    placeholder="john@email.com" required />
              <Input label="Phone"    value={form.phone}    onChange={set("phone")}    placeholder="+1 555-0000" />
              <Input label="Password" value={form.password} onChange={set("password")} type="password" required />
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <Input label="Date of Birth" value={form.dob}    onChange={set("dob")}    type="date" />
                <Input label="Gender"        value={form.gender} onChange={set("gender")} options={["Male","Female","Non-binary","Prefer not to say"]} />
              </div>
              <Input label="Address" value={form.address} onChange={set("address")} placeholder="123 Main St, City, State" />
              <Btn onClick={handleSubmit} style={{ width:"100%", justifyContent:"center", padding:"12px 0" }}>Create Account</Btn>
              <div style={{ textAlign:"center", marginTop:12 }}>
                <span style={{ fontSize:13, color:C.textMuted }}>Already have an account? </span>
                <span onClick={()=>setPage("login")} style={{ fontSize:13, color:C.teal, cursor:"pointer", fontWeight:600 }}>Sign in</span>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ─── PORTAL LAYOUT ────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const NAV_PATIENT = [
  { id:"dashboard",     icon:"🏠", label:"Dashboard"       },
  { id:"appointments",  icon:"📅", label:"Appointments"    },
  { id:"records",       icon:"📋", label:"Medical Records" },
  { id:"notifications", icon:"🔔", label:"Notifications"   },
  { id:"profile",       icon:"👤", label:"My Profile"      },
];
const NAV_ADMIN = [
  { id:"dashboard",     icon:"📊", label:"Dashboard"       },
  { id:"patients",      icon:"👥", label:"Patients"        },
  { id:"doctors",       icon:"🩺", label:"Doctors"         },
  { id:"appointments",  icon:"📅", label:"Appointments"    },
  { id:"records",       icon:"📋", label:"Medical Records" },
  { id:"notifications", icon:"🔔", label:"Notifications"   },
];
const NAV_DOCTOR = [
  { id:"dashboard",     icon:"🏠", label:"Dashboard"       },
  { id:"appointments",  icon:"📅", label:"My Appointments" },
  { id:"records",       icon:"📋", label:"Patient Records" },
  { id:"notifications", icon:"🔔", label:"Notifications"   },
  { id:"profile",       icon:"👤", label:"My Profile"      },
];

const Layout = ({ children }) => {
  const { user, logout, activePage, setActivePage, setPage } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navItems = user?.role==="admin" ? NAV_ADMIN : user?.role==="doctor" ? NAV_DOCTOR : NAV_PATIENT;
  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.bg }}>
      <div style={{ width:sidebarOpen?240:72, background:C.sidebar, flexShrink:0, transition:"width 0.3s", overflow:"hidden", display:"flex", flexDirection:"column", position:"sticky", top:0, height:"100vh" }}>
        <div style={{ padding:"20px 16px", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:40, height:40, borderRadius:12, background:C.teal, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>🏥</div>
            {sidebarOpen && <div>
              <div style={{ color:"#fff", fontWeight:700, fontSize:15, fontFamily:"'Cormorant Garamond', serif" }}>MediCare</div>
              <div style={{ color:"rgba(255,255,255,0.4)", fontSize:11, textTransform:"capitalize" }}>{user?.role} Portal</div>
            </div>}
          </div>
        </div>
        <nav style={{ flex:1, padding:"12px 8px", overflowY:"auto" }}>
          {navItems.map(item=>(
            <div key={item.id} onClick={()=>setActivePage(item.id)} style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 12px", borderRadius:12, cursor:"pointer", marginBottom:4, transition:"all 0.2s", background:activePage===item.id?C.teal:"transparent", color:activePage===item.id?"#fff":"rgba(255,255,255,0.55)" }}
              onMouseEnter={e=>activePage!==item.id&&(e.currentTarget.style.background="rgba(255,255,255,0.07)")}
              onMouseLeave={e=>activePage!==item.id&&(e.currentTarget.style.background="transparent")}>
              <span style={{ fontSize:18, flexShrink:0 }}>{item.icon}</span>
              {sidebarOpen && <span style={{ fontSize:14, fontWeight:500, whiteSpace:"nowrap" }}>{item.label}</span>}
            </div>
          ))}
        </nav>
        <div style={{ padding:"12px 8px", borderTop:"1px solid rgba(255,255,255,0.08)" }}>
          <div onClick={()=>setSidebarOpen(o=>!o)} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:12, cursor:"pointer", color:"rgba(255,255,255,0.4)", transition:"all 0.2s" }}
            onMouseEnter={e=>(e.currentTarget.style.background="rgba(255,255,255,0.07)")} onMouseLeave={e=>(e.currentTarget.style.background="transparent")}>
            <span style={{ fontSize:18 }}>{sidebarOpen?"◀":"▶"}</span>
            {sidebarOpen && <span style={{ fontSize:13 }}>Collapse</span>}
          </div>
          <div onClick={()=>setPage("home")} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:12, cursor:"pointer", color:"rgba(255,255,255,0.4)", transition:"all 0.2s" }}
            onMouseEnter={e=>(e.currentTarget.style.background="rgba(255,255,255,0.07)")} onMouseLeave={e=>(e.currentTarget.style.background="transparent")}>
            <span style={{ fontSize:18 }}>🌐</span>
            {sidebarOpen && <span style={{ fontSize:13 }}>Home Page</span>}
          </div>
          <div onClick={logout} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:12, cursor:"pointer", color:"rgba(255,255,255,0.4)", transition:"all 0.2s" }}
            onMouseEnter={e=>(e.currentTarget.style.background="rgba(239,68,68,0.15)")} onMouseLeave={e=>(e.currentTarget.style.background="transparent")}>
            <span style={{ fontSize:18 }}>🚪</span>
            {sidebarOpen && <span style={{ fontSize:13 }}>Logout</span>}
          </div>
        </div>
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>
        <div style={{ background:"#fff", borderBottom:`1px solid ${C.border}`, padding:"0 24px", height:64, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 }}>
          <div>
            <h2 style={{ fontSize:18, fontWeight:700, textTransform:"capitalize" }}>{activePage.replace("-"," ")}</h2>
            <p style={{ fontSize:12, color:C.textMuted }}>{new Date().toDateString()}</p>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ textAlign:"right" }}>
              <p style={{ fontSize:14, fontWeight:600 }}>{user?.name}</p>
              <p style={{ fontSize:12, color:C.textMuted, textTransform:"capitalize" }}>{user?.role}</p>
            </div>
            <Avatar initials={user?.initials||"U"} size={38} />
          </div>
        </div>
        <div style={{ flex:1, padding:24, overflow:"auto" }} className="fade-in">{children}</div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ─── PATIENT PAGES ────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const PatientDashboard = () => {
  const { user } = useApp();
  const myAppts   = APPOINTMENTS.filter(a=>a.patientId===user?.patientId).slice(0,3);
  const myRecords = MEDICAL_RECORDS.filter(r=>r.patientId===user?.patientId).slice(0,2);
  const unread    = NOTIFICATIONS.filter(n=>!n.read).length;
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:700, marginBottom:4 }}>Welcome back, {user?.name?.split(" ")[0]}! 👋</h1>
        <p style={{ color:C.textMuted }}>Here's a summary of your health activity.</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px,1fr))", gap:16, marginBottom:24 }}>
        <StatCard icon="📅" label="Upcoming Appointments" value={myAppts.length}   color={C.teal}  sub="Next: March 15" />
        <StatCard icon="📋" label="Medical Records"        value={myRecords.length} color={C.blue}  sub="Last updated: Feb 10" />
        <StatCard icon="🔔" label="Unread Notifications"   value={unread}           color={C.amber} sub={`${unread} new`} />
        <StatCard icon="💊" label="Active Prescriptions"   value="2"                color={C.green} sub="All up to date" />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
        <Card>
          <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16 }}>📅 Upcoming Appointments</h3>
          {myAppts.length===0 ? <p style={{ color:C.textMuted, fontSize:14 }}>No upcoming appointments</p> : myAppts.map(a=>(
            <div key={a.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
              <div style={{ width:44, height:44, borderRadius:12, background:C.tealLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🩺</div>
              <div style={{ flex:1 }}>
                <p style={{ fontWeight:600, fontSize:14 }}>{a.doctor}</p>
                <p style={{ color:C.textMuted, fontSize:12 }}>{a.dept} · {a.date} at {a.time}</p>
              </div>
              <Badge label={a.status} color={statusColor(a.status)} />
            </div>
          ))}
        </Card>
        <Card>
          <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16 }}>📋 Recent Medical Records</h3>
          {myRecords.length===0 ? <p style={{ color:C.textMuted, fontSize:14 }}>No records found</p> : myRecords.map(r=>(
            <div key={r.id} style={{ display:"flex", gap:12, padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
              <div style={{ width:44, height:44, borderRadius:12, background:C.blueLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>📄</div>
              <div>
                <p style={{ fontWeight:600, fontSize:14 }}>{r.diagnosis}</p>
                <p style={{ color:C.textMuted, fontSize:12 }}>{r.doctor} · {r.date}</p>
                <Badge label={r.type} color={C.blue} />
              </div>
            </div>
          ))}
        </Card>
      </div>
      <Card>
        <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16 }}>🔔 Recent Notifications</h3>
        {NOTIFICATIONS.slice(0,3).map(n=>(
          <div key={n.id} style={{ display:"flex", gap:12, padding:"12px 0", borderBottom:`1px solid ${C.border}`, alignItems:"flex-start" }}>
            <div style={{ width:36, height:36, borderRadius:10, background:n.read?C.border:C.tealLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>
              {{appointment:"📅",report:"📋",reminder:"💊",message:"💬"}[n.type]}
            </div>
            <div style={{ flex:1 }}>
              <p style={{ fontSize:14, fontWeight:n.read?400:600 }}>{n.msg}</p>
              <p style={{ fontSize:12, color:C.textMuted, marginTop:2 }}>{n.time}</p>
            </div>
            {!n.read && <div style={{ width:8, height:8, borderRadius:4, background:C.teal, flexShrink:0, marginTop:6 }} />}
          </div>
        ))}
      </Card>
    </div>
  );
};

const PatientAppointments = () => {
  const { user } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [appointments, setAppointments] = useState(APPOINTMENTS);
  const [form, setForm] = useState({ doctor:"",dept:"",date:"",time:"",reason:"" });
  const myAppts = appointments.filter(a=>user?.role==="patient"?a.patientId===user.patientId:true);
  const set = k => v => setForm(f=>({...f,[k]:v}));
  const book = () => {
    if(!form.doctor||!form.date) return;
    setAppointments(p=>[...p,{ id:`A00${p.length+1}`, patient:user.name, patientId:user.patientId, doctor:form.doctor, dept:form.dept||"General", date:form.date, time:form.time||"10:00 AM", status:"Pending", reason:form.reason }]);
    setShowModal(false); setForm({ doctor:"",dept:"",date:"",time:"",reason:"" });
  };
  const cancel = id => setAppointments(p=>p.map(a=>a.id===id?{...a,status:"Cancelled"}:a));
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>My Appointments</h2>
        <Btn onClick={()=>setShowModal(true)}>+ Book Appointment</Btn>
      </div>
      <div style={{ display:"grid", gap:16 }}>
        {myAppts.map(a=>(
          <Card key={a.id}>
            <div style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
              <div style={{ width:52, height:52, borderRadius:14, background:C.tealLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>🩺</div>
              <div style={{ flex:1, minWidth:180 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                  <p style={{ fontWeight:700, fontSize:16 }}>{a.doctor}</p>
                  <Badge label={a.status} color={statusColor(a.status)} />
                </div>
                <p style={{ color:C.textMuted, fontSize:13 }}>{a.dept} · {a.reason}</p>
                <p style={{ color:C.teal, fontSize:13, fontWeight:600, marginTop:4 }}>📅 {a.date} at {a.time}</p>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                {a.status!=="Cancelled" && <Btn variant="danger" size="sm" onClick={()=>cancel(a.id)}>Cancel</Btn>}
                <Btn variant="ghost" size="sm">Details</Btn>
              </div>
            </div>
          </Card>
        ))}
        {myAppts.length===0 && <Card><p style={{ textAlign:"center", color:C.textMuted, padding:"32px 0" }}>No appointments. Book your first appointment!</p></Card>}
      </div>
      {showModal && (
        <Modal title="📅 Book New Appointment" onClose={()=>setShowModal(false)}>
          <Input label="Doctor" value={form.doctor} onChange={set("doctor")} options={DOCTORS.map(d=>d.name)} required />
          <Input label="Department" value={form.dept} onChange={set("dept")} options={["Cardiology","Neurology","Pediatrics","Orthopedics","General"]} />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Input label="Date" value={form.date} onChange={set("date")} type="date" required />
            <Input label="Time" value={form.time} onChange={set("time")} options={["9:00 AM","10:00 AM","11:00 AM","2:00 PM","3:00 PM","4:00 PM"]} />
          </div>
          <Input label="Reason for Visit" value={form.reason} onChange={set("reason")} placeholder="Brief description" />
          <div style={{ display:"flex", gap:12, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setShowModal(false)}>Cancel</Btn>
            <Btn onClick={book}>Confirm Booking</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

const PatientRecords = () => {
  const { user } = useApp();
  const records = user?.role==="patient" ? MEDICAL_RECORDS.filter(r=>r.patientId===user.patientId) : MEDICAL_RECORDS;
  return (
    <div>
      <h2 style={{ fontSize:22, fontWeight:700, marginBottom:24 }}>Medical Records</h2>
      {records.length===0
        ? <Card><p style={{ textAlign:"center", color:C.textMuted, padding:"32px 0" }}>No medical records found.</p></Card>
        : records.map(r=>(
          <Card key={r.id} style={{ marginBottom:16 }}>
            <div style={{ display:"flex", gap:16, alignItems:"flex-start", flexWrap:"wrap" }}>
              <div style={{ width:52, height:52, borderRadius:14, background:C.blueLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>📄</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                  <h3 style={{ fontWeight:700, fontSize:16 }}>{r.diagnosis}</h3>
                  <Badge label={r.type} color={C.blue} />
                </div>
                <p style={{ color:C.textMuted, fontSize:13, marginBottom:4 }}>👨‍⚕️ {r.doctor} · {r.date}</p>
                {user?.role!=="patient" && <p style={{ color:C.textMuted, fontSize:13, marginBottom:4 }}>🧑 Patient: {r.patient}</p>}
                <div style={{ background:"#f8fafc", borderRadius:10, padding:14, marginTop:12 }}>
                  <p style={{ fontSize:13, marginBottom:8 }}><strong>💊 Prescription:</strong> {r.prescription}</p>
                  <p style={{ fontSize:13 }}><strong>📝 Notes:</strong> {r.notes}</p>
                </div>
              </div>
              <Btn variant="secondary" size="sm">⬇ Download</Btn>
            </div>
          </Card>
        ))
      }
    </div>
  );
};

const NotificationsPage = () => {
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>Notifications</h2>
        <Btn variant="ghost" size="sm" onClick={()=>setNotifs(ns=>ns.map(n=>({...n,read:true})))}>Mark all as read</Btn>
      </div>
      <Card>
        {notifs.map((n,i)=>(
          <div key={n.id} onClick={()=>setNotifs(ns=>ns.map(x=>x.id===n.id?{...x,read:true}:x))} style={{ display:"flex", gap:14, padding:"16px 0", borderBottom:i<notifs.length-1?`1px solid ${C.border}`:"none", cursor:"pointer" }}>
            <div style={{ width:44, height:44, borderRadius:12, background:n.read?"#f0f4f8":C.tealLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>
              {{appointment:"📅",report:"📋",reminder:"💊",message:"💬"}[n.type]}
            </div>
            <div style={{ flex:1 }}>
              <p style={{ fontSize:14, fontWeight:n.read?400:600, marginBottom:4 }}>{n.msg}</p>
              <p style={{ fontSize:12, color:C.textMuted }}>{n.time}</p>
            </div>
            {!n.read && <div style={{ width:10, height:10, borderRadius:5, background:C.teal, flexShrink:0, marginTop:8 }} />}
          </div>
        ))}
      </Card>
    </div>
  );
};

const ProfilePage = () => {
  const { user } = useApp();
  const patient = PATIENTS.find(p=>p.id===user?.patientId)||{};
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ phone:patient.phone||"", address:patient.address||"", emergency:"Jane Johnson | 555-9999" });
  const set = k => v => setForm(f=>({...f,[k]:v}));
  return (
    <div style={{ maxWidth:720 }}>
      <h2 style={{ fontSize:22, fontWeight:700, marginBottom:24 }}>My Profile</h2>
      <Card style={{ marginBottom:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:20, marginBottom:24 }}>
          <div style={{ width:80, height:80, borderRadius:24, background:C.teal+"25", border:`3px solid ${C.teal}50`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, fontWeight:700, color:C.teal }}>{user?.initials}</div>
          <div>
            <h3 style={{ fontSize:22, fontWeight:700 }}>{user?.name}</h3>
            <p style={{ color:C.textMuted }}>Patient ID: {user?.patientId}</p>
            <Badge label="Active Patient" color={C.green} />
          </div>
          <Btn variant="ghost" size="sm" style={{ marginLeft:"auto" }} onClick={()=>setEdit(e=>!e)}>{edit?"Cancel":"✏️ Edit"}</Btn>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
          {[["Email",user?.email],["Date of Birth",patient.dob||"N/A"],["Gender",patient.gender||"N/A"],["Age",patient.age||"N/A"]].map(([k,v])=>(
            <div key={k} style={{ background:"#f8fafc", borderRadius:12, padding:"14px 16px" }}>
              <p style={{ fontSize:12, color:C.textMuted, fontWeight:600, marginBottom:4 }}>{k}</p>
              <p style={{ fontSize:15, fontWeight:500 }}>{v}</p>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <h3 style={{ fontWeight:700, marginBottom:20, fontSize:16 }}>Contact & Emergency Info</h3>
        {edit ? (
          <>
            <Input label="Phone Number"      value={form.phone}     onChange={set("phone")} />
            <Input label="Address"           value={form.address}   onChange={set("address")} />
            <Input label="Emergency Contact" value={form.emergency} onChange={set("emergency")} />
            <Btn onClick={()=>setEdit(false)}>Save Changes</Btn>
          </>
        ) : (
          <div style={{ display:"grid", gap:12 }}>
            {[["📞 Phone",form.phone],["📍 Address",form.address],["🆘 Emergency Contact",form.emergency]].map(([k,v])=>(
              <div key={k} style={{ display:"flex", gap:12, padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
                <span style={{ fontWeight:600, fontSize:14, minWidth:160, color:C.textMuted }}>{k}</span>
                <span style={{ fontSize:14 }}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ─── ADMIN PAGES ──────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const AdminDashboard = () => {
  const today   = APPOINTMENTS.filter(a=>a.date==="2026-03-15").length;
  const pending = APPOINTMENTS.filter(a=>a.status==="Pending").length;
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:700, marginBottom:4 }}>Admin Dashboard 📊</h1>
        <p style={{ color:C.textMuted }}>Hospital management overview</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px,1fr))", gap:16, marginBottom:24 }}>
        <StatCard icon="👥" label="Total Patients"       value={PATIENTS.length}  color={C.blue}   sub="+3 this week" />
        <StatCard icon="🩺" label="Total Doctors"        value={DOCTORS.length}   color={C.teal}   sub="All active" />
        <StatCard icon="📅" label="Today's Appointments" value={today}            color={C.purple} sub="March 15" />
        <StatCard icon="⏳" label="Pending Approvals"    value={pending}          color={C.amber}  sub="Needs attention" />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1.5fr 1fr", gap:20, marginBottom:20 }}>
        <Card>
          <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16 }}>📅 Recent Appointments</h3>
          {APPOINTMENTS.slice(0,4).map(a=>(
            <div key={a.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:`1px solid ${C.border}` }}>
              <Avatar initials={a.patient.split(" ").map(x=>x[0]).join("")} size={36} color={C.teal} />
              <div style={{ flex:1 }}>
                <p style={{ fontWeight:600, fontSize:13 }}>{a.patient}</p>
                <p style={{ color:C.textMuted, fontSize:12 }}>{a.doctor} · {a.date}</p>
              </div>
              <Badge label={a.status} color={statusColor(a.status)} />
            </div>
          ))}
        </Card>
        <Card>
          <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16 }}>🩺 Doctors on Duty</h3>
          {DOCTORS.slice(0,4).map(d=>(
            <div key={d.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:`1px solid ${C.border}` }}>
              <Avatar initials={d.avatar} size={36} color={d.color} />
              <div>
                <p style={{ fontWeight:600, fontSize:13 }}>{d.name}</p>
                <p style={{ color:C.textMuted, fontSize:12 }}>{d.dept}</p>
              </div>
            </div>
          ))}
        </Card>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
        {[
          { label:"Active Patients",        val:PATIENTS.filter(p=>p.status==="Active").length,       total:PATIENTS.length,       color:C.green },
          { label:"Confirmed Appointments", val:APPOINTMENTS.filter(a=>a.status==="Confirmed").length, total:APPOINTMENTS.length,   color:C.teal  },
          { label:"Pending Records",        val:MEDICAL_RECORDS.length,                               total:MEDICAL_RECORDS.length, color:C.blue  },
        ].map(stat=>(
          <Card key={stat.label}>
            <p style={{ fontSize:13, color:C.textMuted, marginBottom:8 }}>{stat.label}</p>
            <p style={{ fontSize:28, fontWeight:700 }}>{stat.val}<span style={{ fontSize:14, color:C.textMuted, fontWeight:400 }}>/{stat.total}</span></p>
            <div style={{ height:6, background:C.border, borderRadius:3, marginTop:12 }}>
              <div style={{ height:"100%", width:`${(stat.val/stat.total)*100}%`, background:stat.color, borderRadius:3, transition:"width 1s" }} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const PatientsPage = () => {
  const [patients, setPatients] = useState(PATIENTS);
  const [search, setSearch] = useState("");
  const [editModal, setEditModal] = useState(null);
  const filtered = patients.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())||p.email.includes(search)||p.id.includes(search));
  const toggleStatus = id => setPatients(ps=>ps.map(p=>p.id===id?{...p,status:p.status==="Active"?"Inactive":"Active"}:p));
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24, flexWrap:"wrap", gap:12 }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>Patient Management</h2>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search patients..." style={{ padding:"9px 16px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, width:240, fontFamily:"inherit", outline:"none" }} />
      </div>
      <Card style={{ padding:0 }}>
        <Table columns={["Patient ID","Name","Age","Phone","Email","Status","Actions"]} rows={filtered.map(p=>[
          <span style={{ fontWeight:600, color:C.teal }}>{p.id}</span>,
          <div style={{ display:"flex", alignItems:"center", gap:8 }}><Avatar initials={p.name.split(" ").map(x=>x[0]).join("")} size={30} /><span style={{ fontWeight:500 }}>{p.name}</span></div>,
          p.age, p.phone,
          <span style={{ color:C.blue }}>{p.email}</span>,
          <Badge label={p.status} color={statusColor(p.status)} />,
          <div style={{ display:"flex", gap:6 }}>
            <Btn size="sm" variant="secondary" onClick={()=>setEditModal(p)}>Edit</Btn>
            <Btn size="sm" variant={p.status==="Active"?"danger":"success"} onClick={()=>toggleStatus(p.id)}>{p.status==="Active"?"Deactivate":"Activate"}</Btn>
          </div>
        ])} />
      </Card>
      {editModal && (
        <Modal title={`Edit Patient — ${editModal.name}`} onClose={()=>setEditModal(null)}>
          <Input label="Phone"   value={editModal.phone}   onChange={v=>setEditModal(m=>({...m,phone:v}))} />
          <Input label="Address" value={editModal.address} onChange={v=>setEditModal(m=>({...m,address:v}))} />
          <Input label="Status"  value={editModal.status}  onChange={v=>setEditModal(m=>({...m,status:v}))} options={["Active","Inactive"]} />
          <div style={{ display:"flex", gap:12, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setEditModal(null)}>Cancel</Btn>
            <Btn onClick={()=>{ setPatients(ps=>ps.map(p=>p.id===editModal.id?editModal:p)); setEditModal(null); }}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState(DOCTORS);
  const [showModal, setShowModal] = useState(false);
  const [editDoc, setEditDoc] = useState(null);
  const [form, setForm] = useState({ name:"",dept:"",qual:"",exp:"",days:"",time:"" });
  const set = k => v => setForm(f=>({...f,[k]:v}));
  const save = () => {
    if(editDoc) setDoctors(ds=>ds.map(d=>d.id===editDoc.id?{...d,...form}:d));
    else setDoctors(ds=>[...ds,{ id:ds.length+1, avatar:form.name.split(" ").filter(w=>w.length>1).map(w=>w[0]).join("").slice(0,2).toUpperCase(), color:C.teal, ...form }]);
    setShowModal(false); setEditDoc(null); setForm({ name:"",dept:"",qual:"",exp:"",days:"",time:"" });
  };
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>Doctor Management</h2>
        <Btn onClick={()=>{ setEditDoc(null); setForm({ name:"",dept:"",qual:"",exp:"",days:"",time:"" }); setShowModal(true); }}>+ Add Doctor</Btn>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px,1fr))", gap:16 }}>
        {doctors.map(d=>(
          <Card key={d.id}>
            <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
              <Avatar initials={d.avatar} size={52} color={d.color} />
              <div><p style={{ fontWeight:700, fontSize:15 }}>{d.name}</p><Badge label={d.dept} color={d.color} /></div>
            </div>
            <div style={{ display:"grid", gap:8, marginBottom:16 }}>
              {[["🎓 Qualification",d.qual],["⏳ Experience",d.exp],["📅 Available Days",d.days],["🕐 Time",d.time]].map(([k,v])=>(
                <div key={k} style={{ display:"flex", gap:8, fontSize:13 }}><span style={{ color:C.textMuted, minWidth:130 }}>{k}</span><span style={{ fontWeight:500 }}>{v}</span></div>
              ))}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <Btn size="sm" variant="secondary" onClick={()=>{ setEditDoc(d); setForm(d); setShowModal(true); }}>Edit</Btn>
              <Btn size="sm" variant="danger" onClick={()=>setDoctors(ds=>ds.filter(x=>x.id!==d.id))}>Remove</Btn>
            </div>
          </Card>
        ))}
      </div>
      {showModal && (
        <Modal title={editDoc?"Edit Doctor":"Add New Doctor"} onClose={()=>{ setShowModal(false); setEditDoc(null); }}>
          <Input label="Full Name"     value={form.name} onChange={set("name")} placeholder="Dr. First Last" required />
          <Input label="Department"    value={form.dept} onChange={set("dept")} options={["Cardiology","Neurology","Pediatrics","Orthopedics","General Medicine","Dermatology","Oncology"]} />
          <Input label="Qualification" value={form.qual} onChange={set("qual")} placeholder="MD, FACC" />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Input label="Experience"     value={form.exp}  onChange={set("exp")}  placeholder="10 years" />
            <Input label="Available Days" value={form.days} onChange={set("days")} placeholder="Mon-Fri" />
          </div>
          <Input label="Available Time" value={form.time} onChange={set("time")} placeholder="9AM-5PM" />
          <div style={{ display:"flex", gap:12, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>{ setShowModal(false); setEditDoc(null); }}>Cancel</Btn>
            <Btn onClick={save}>{editDoc?"Save Changes":"Add Doctor"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

const AppointmentsAdminPage = () => {
  const [appointments, setAppointments] = useState(APPOINTMENTS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = appointments.filter(a=>(filter==="All"||a.status===filter)&&(a.patient.toLowerCase().includes(search.toLowerCase())||a.doctor.toLowerCase().includes(search.toLowerCase())));
  const update = (id,status) => setAppointments(p=>p.map(a=>a.id===id?{...a,status}:a));
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, flexWrap:"wrap", gap:12 }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>Appointment Management</h2>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search..." style={{ padding:"9px 14px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:13, fontFamily:"inherit", outline:"none", width:200 }} />
          <div style={{ display:"flex", gap:6 }}>
            {["All","Confirmed","Pending","Cancelled"].map(f=>(
              <button key={f} onClick={()=>setFilter(f)} style={{ padding:"8px 14px", borderRadius:8, border:"none", cursor:"pointer", fontSize:12, fontWeight:600, fontFamily:"inherit", background:filter===f?C.teal:"#e2e8f0", color:filter===f?"#fff":C.textMuted }}>{f}</button>
            ))}
          </div>
        </div>
      </div>
      <Card style={{ padding:0 }}>
        <Table columns={["ID","Patient","Doctor","Department","Date & Time","Status","Actions"]} rows={filtered.map(a=>[
          <span style={{ fontWeight:600, color:C.teal, fontSize:12 }}>{a.id}</span>, a.patient, a.doctor,
          <Badge label={a.dept} color={C.blue} />,
          <span style={{ fontSize:13 }}>{a.date}<br/><span style={{ color:C.textMuted }}>{a.time}</span></span>,
          <Badge label={a.status} color={statusColor(a.status)} />,
          <div style={{ display:"flex", gap:4 }}>
            {a.status==="Pending" && <><Btn size="sm" variant="success" onClick={()=>update(a.id,"Confirmed")}>✓</Btn><Btn size="sm" variant="danger" onClick={()=>update(a.id,"Cancelled")}>✗</Btn></>}
            {a.status!=="Pending" && <Btn size="sm" variant="ghost">View</Btn>}
          </div>
        ])} />
      </Card>
    </div>
  );
};

const MedicalRecordsAdminPage = () => {
  const [records, setRecords] = useState(MEDICAL_RECORDS);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patientId:"",doctor:"",diagnosis:"",prescription:"",notes:"",type:"" });
  const set = k => v => setForm(f=>({...f,[k]:v}));
  const add = () => {
    const patient = PATIENTS.find(p=>p.id===form.patientId);
    if(!patient||!form.diagnosis) return;
    setRecords(rs=>[...rs,{ id:`MR00${rs.length+1}`, patient:patient.name, doctor:form.doctor, date:new Date().toISOString().split("T")[0], ...form }]);
    setShowModal(false); setForm({ patientId:"",doctor:"",diagnosis:"",prescription:"",notes:"",type:"" });
  };
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>Medical Records</h2>
        <Btn onClick={()=>setShowModal(true)}>+ Add Record</Btn>
      </div>
      <Card style={{ padding:0 }}>
        <Table columns={["Record ID","Patient","Doctor","Diagnosis","Date","Type","Actions"]} rows={records.map(r=>[
          <span style={{ fontWeight:600, color:C.teal, fontSize:12 }}>{r.id}</span>, r.patient, r.doctor,
          <span style={{ maxWidth:200, display:"block", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.diagnosis}</span>,
          r.date, <Badge label={r.type} color={C.blue} />,
          <Btn size="sm" variant="secondary">View</Btn>
        ])} />
      </Card>
      {showModal && (
        <Modal title="Add Medical Record" onClose={()=>setShowModal(false)}>
          <Input label="Patient ID"        value={form.patientId}    onChange={set("patientId")}    options={PATIENTS.map(p=>p.id)} required />
          <Input label="Doctor"            value={form.doctor}       onChange={set("doctor")}       options={DOCTORS.map(d=>d.name)} />
          <Input label="Record Type"       value={form.type}         onChange={set("type")}         options={["Diagnosis","Lab Result","Prescription","Imaging"]} />
          <Input label="Diagnosis / Title" value={form.diagnosis}    onChange={set("diagnosis")}    placeholder="e.g. Hypertension Stage 1" required />
          <Input label="Prescription"      value={form.prescription} onChange={set("prescription")} placeholder="Medications prescribed" />
          <Input label="Notes"             value={form.notes}        onChange={set("notes")}        placeholder="Doctor's notes..." />
          <div style={{ display:"flex", gap:12, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setShowModal(false)}>Cancel</Btn>
            <Btn onClick={add}>Save Record</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

const AdminNotificationsPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [sent, setSent] = useState([
    { id:1, title:"System Maintenance", msg:"Portal will be down March 12, 2AM–4AM EST.", target:"All Users",    time:"2 days ago" },
    { id:2, title:"Health Alert",       msg:"Annual flu vaccinations now available.",       target:"All Patients", time:"1 week ago" },
  ]);
  const [form, setForm] = useState({ title:"",msg:"",target:"" });
  const set = k => v => setForm(f=>({...f,[k]:v}));
  const send = () => {
    if(!form.title||!form.msg) return;
    setSent(s=>[{ id:s.length+1, ...form, time:"Just now" },...s]);
    setShowModal(false); setForm({ title:"",msg:"",target:"" });
  };
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>Notification Center</h2>
        <Btn onClick={()=>setShowModal(true)}>📢 Send Notification</Btn>
      </div>
      <div style={{ display:"grid", gap:14 }}>
        {sent.map(n=>(
          <Card key={n.id}>
            <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
              <div style={{ width:44, height:44, borderRadius:12, background:C.blueLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>📣</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                  <p style={{ fontWeight:700 }}>{n.title}</p>
                  <Badge label={n.target||"All Users"} color={C.blue} />
                </div>
                <p style={{ fontSize:14, color:C.textMuted, marginBottom:4 }}>{n.msg}</p>
                <p style={{ fontSize:12, color:C.textMuted }}>Sent {n.time}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {showModal && (
        <Modal title="Send Notification" onClose={()=>setShowModal(false)}>
          <Input label="Title"           value={form.title}  onChange={set("title")}  placeholder="Notification title" required />
          <Input label="Target Audience" value={form.target} onChange={set("target")} options={["All Users","All Patients","All Doctors","Specific Patient"]} />
          <div style={{ marginBottom:16 }}>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:C.textMuted, marginBottom:6 }}>Message</label>
            <textarea value={form.msg} onChange={e=>set("msg")(e.target.value)} placeholder="Write your message here..." rows={4}
              style={{ width:"100%", padding:"10px 14px", borderRadius:10, border:`1.5px solid ${C.border}`, fontSize:14, fontFamily:"inherit", resize:"vertical", outline:"none" }}
              onFocus={e=>(e.target.style.borderColor=C.teal)} onBlur={e=>(e.target.style.borderColor=C.border)}
            />
          </div>
          <div style={{ display:"flex", gap:12, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={()=>setShowModal(false)}>Cancel</Btn>
            <Btn onClick={send}>📢 Send Now</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

const DoctorDashboard = () => {
  const myAppts = APPOINTMENTS.filter(a=>a.doctor==="Dr. Sarah Mitchell");
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:700, marginBottom:4 }}>Good morning, Dr. Mitchell! 👋</h1>
        <p style={{ color:C.textMuted }}>You have {myAppts.filter(a=>a.status!=="Cancelled").length} appointments this week.</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px,1fr))", gap:16, marginBottom:24 }}>
        <StatCard icon="📅" label="Total Appointments" value={myAppts.length}                                    color={C.teal}  />
        <StatCard icon="✅" label="Confirmed"           value={myAppts.filter(a=>a.status==="Confirmed").length} color={C.green} />
        <StatCard icon="⏳" label="Pending"             value={myAppts.filter(a=>a.status==="Pending").length}   color={C.amber} />
        <StatCard icon="👥" label="Unique Patients"     value={new Set(myAppts.map(a=>a.patientId)).size}        color={C.blue}  />
      </div>
      <Card>
        <h3 style={{ fontWeight:700, marginBottom:16, fontSize:16 }}>📅 My Appointments</h3>
        {myAppts.map(a=>(
          <div key={a.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
            <Avatar initials={a.patient.split(" ").map(x=>x[0]).join("")} size={40} color={C.teal} />
            <div style={{ flex:1 }}>
              <p style={{ fontWeight:600 }}>{a.patient}</p>
              <p style={{ color:C.textMuted, fontSize:13 }}>{a.reason} · {a.date} at {a.time}</p>
            </div>
            <Badge label={a.status} color={statusColor(a.status)} />
          </div>
        ))}
      </Card>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ─── ROOT APP ─────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [user,        setUser]        = useState(null);
  const [page,        setPage]        = useState("home");
  const [activePage,  setActivePage]  = useState("dashboard");

  // --- authentication helpers ------------------------------------------------
  // keep a list of users in state and persist it to localStorage so that
  // registrations are remembered across reloads.  The demo accounts are
  // seeded by default but can be extended by the register page.
  const [users, setUsers] = useState(() => {
    try {
      const stored = localStorage.getItem("users");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn("failed to parse stored users", e);
    }
    // default/demo accounts
    return [
      { role: "admin",   email: "admin@hospital.com",   password: "admin123",   name: "Admin User",        initials: "AU" },
      { role: "patient", email: "alice@email.com",     password: "patient123", name: "Alice Johnson",     initials: "AJ", patientId: "P001" },
      { role: "doctor",  email: "doctor@hospital.com",  password: "doctor123",  name: "Dr. Sarah Mitchell", initials: "SM" },
    ];
  });

  // keep storage in sync
  useEffect(() => {
    try {
      localStorage.setItem("users", JSON.stringify(users));
    } catch (e) {
      console.warn("could not save users", e);
    }
  }, [users]);

  const attemptLogin = ({ email, password, role }) => {
    return users.find(u => u.email === email && u.password === password && u.role === role) || null;
  };

  const registerUser = (newUser) => {
    setUsers(u => [...u, newUser]);
  };

  const login  = (userData) => { setUser(userData); setActivePage("dashboard"); setPage("app"); };
  const logout = ()          => { setUser(null); setPage("home"); setActivePage("dashboard"); };

  const renderPortalPage = () => {
    if (user?.role==="admin") return ({
      dashboard:     <AdminDashboard />,
      patients:      <PatientsPage />,
      doctors:       <DoctorsPage />,
      appointments:  <AppointmentsAdminPage />,
      records:       <MedicalRecordsAdminPage />,
      notifications: <AdminNotificationsPage />,
    }[activePage] || <AdminDashboard />);

    if (user?.role==="doctor") return ({
      dashboard:     <DoctorDashboard />,
      appointments:  <PatientAppointments />,
      records:       <PatientRecords />,
      notifications: <NotificationsPage />,
      profile:       <ProfilePage />,
    }[activePage] || <DoctorDashboard />);

    return ({
      dashboard:     <PatientDashboard />,
      appointments:  <PatientAppointments />,
      records:       <PatientRecords />,
      notifications: <NotificationsPage />,
      profile:       <ProfilePage />,
    }[activePage] || <PatientDashboard />);
  };

  return (
    <AppCtx.Provider value={{
      user, login, logout,
      page, setPage,
      activePage, setActivePage,
      // new helpers exposed to auth pages
      attemptLogin,
      registerUser,
      users, // expose for potential introspection (e.g. computing next ID)
    }}>
      {page==="home"     && <LandingPage />}
      {page==="login"    && <LoginPage />}
      {page==="register" && <RegisterPage />}
      {page==="app"      && <Layout><div className="fade-in">{renderPortalPage()}</div></Layout>}
    </AppCtx.Provider>
  );
}