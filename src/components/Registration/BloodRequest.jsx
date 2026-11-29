import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createRequest } from "../../api/api";

gsap.registerPlugin(ScrollTrigger);

const BLOOD_TYPES = ["A+", "A−", "B+", "B−", "O+", "O−", "AB+", "AB−"];
const STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
    "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi",
];
const URGENCY = [
    { label: "Critical", sub: "< 1 hour", color: "#dc2626" },
    { label: "Urgent", sub: "< 6 hours", color: "#e74c3c" },
    { label: "Moderate", sub: "< 24 hours", color: "#f59e0b" },
    { label: "Planned", sub: "< 1 week", color: "#22c55e" },
];
const STEPS = ["Patient", "Blood", "Hospital", "Review"];

const EMPTY = {
    patientName: "", age: "", gender: "", relation: "",
    contactPhone: "", contactEmail: "",
    bloodType: "", units: "1", urgency: "", reason: "",
    hospitalName: "", ward: "", state: "", city: "", pincode: "",
    doctorName: "", doctorPhone: "",
};

const BloodRequest = () => {
    const pageRef = useRef(null);
    const formRef = useRef(null);

    const [step, setStep] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState("");
    const [donorsFound, setDonorsFound] = useState(0);
    const [form, setForm] = useState(EMPTY);

    const handle = (e) => {
        setForm(p => ({ ...p, [e.target.name]: e.target.value }));
        setErrors(p => ({ ...p, [e.target.name]: "" }));
    };

    // Validate current step — return true if OK
    const validate = () => {
        const e = {};
        if (step === 0) {
            if (!form.patientName.trim()) e.patientName = "Required";
            if (!form.age.trim()) e.age = "Required";
            else if (isNaN(form.age) || +form.age < 1 || +form.age > 120) e.age = "Enter a valid age (1-120)";
            if (!form.gender) e.gender = "Required";
            if (!form.relation) e.relation = "Required";
            if (!form.contactPhone.trim()) e.contactPhone = "Required";
            else if (!/^[6-9]\d{9}$/.test(form.contactPhone)) e.contactPhone = "Enter valid 10-digit mobile number";
            if (!form.contactEmail.trim()) e.contactEmail = "Required";
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.contactEmail)) e.contactEmail = "Enter a valid email (e.g. name@example.com)";
        }
        if (step === 1) {
            if (!form.bloodType) e.bloodType = "Select a blood type";
            if (!form.urgency) e.urgency = "Select urgency level";
            if (!form.reason) e.reason = "Required";
        }
        if (step === 2) {
            if (!form.hospitalName.trim()) e.hospitalName = "Required";
            if (!form.ward.trim()) e.ward = "Required";
            if (!form.state) e.state = "Required";
            if (!form.city.trim()) e.city = "Required";
            if (!form.pincode.trim()) e.pincode = "Required";
            else if (!/^\d{6}$/.test(form.pincode)) e.pincode = "Must be exactly 6 digits";
            if (!form.doctorName.trim()) e.doctorName = "Required";
            if (!form.doctorPhone.trim()) e.doctorPhone = "Required";
            else if (!/^[6-9]\d{9}$/.test(form.doctorPhone)) e.doctorPhone = "Enter valid 10-digit number";
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const slide = (dir = 1) => {
        const panel = formRef.current?.querySelector(".req-panel");
        if (!panel) return;
        gsap.fromTo(panel,
            { x: dir * 40, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.45, ease: "power3.out" }
        );
    };

    const next = () => {
        if (!validate()) {
            // Shake the form on error
            gsap.fromTo(formRef.current,
                { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1,0.3)" }
            );
            return;
        }
        if (step < STEPS.length - 1) { setStep(s => s + 1); setTimeout(() => slide(1), 10); }
    };

    const back = () => {
        if (step > 0) { setErrors({}); setStep(s => s - 1); setTimeout(() => slide(-1), 10); }
    };

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setApiError("");

        try {
            // Map Unicode minus (−) to regular hyphen (-) to match backend blood group format
            const bloodGroup = form.bloodType.replace(/\u2212/g, "-");
            const res = await createRequest({
                bloodGroup,
                pincode: form.pincode,
                patientName: form.patientName,
                contactPhone: form.contactPhone,
                contactEmail: form.contactEmail,
                hospitalName: form.hospitalName,
                city: form.city,
                urgency: form.urgency
            });

            if (res.error) {
                setApiError(res.error);
            } else {
                setDonorsFound(res.donorsFound || 0);
                setSubmitted(true);
            }
        } catch (err) {
            setApiError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(".req-header",
                { y: 30, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 0.8,
                    scrollTrigger: { trigger: ".req-header", start: "top 85%", toggleActions: "restart none none reset" }
                }
            );
            gsap.fromTo(formRef.current,
                { y: 50, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 1, ease: "power3.out",
                    scrollTrigger: { trigger: formRef.current, start: "top 85%", toggleActions: "restart none none reset" }
                }
            );
            setTimeout(() => slide(1), 700);
            ScrollTrigger.refresh();
        }, pageRef);
        return () => ctx.revert();
    }, []);

    useEffect(() => {
        gsap.to(".req-bar-fill", {
            width: `${((step + 1) / STEPS.length) * 100}%`,
            duration: 0.45, ease: "power2.out",
        });
    }, [step]);

    // Label with required star
    const L = ({ name, children }) => (
        <label style={{ display: "block", fontSize: "10px", letterSpacing: "1.5px", textTransform: "uppercase", color: errors[name] ? "#e74c3c" : "#333", marginBottom: "5px", fontWeight: 500 }}>
            {children} <span style={{ color: "#e74c3c" }}>*</span>
            {errors[name] && <span style={{ fontWeight: 400, letterSpacing: 0, textTransform: "none", marginLeft: "6px", fontSize: "10px", color: "#e74c3c" }}>— {errors[name]}</span>}
        </label>
    );

    const inp = (name) => ({
        width: "100%", background: "#fff",
        border: `1px solid ${errors[name] ? "#e74c3c" : "#e5e5e5"}`,
        borderRadius: "6px", padding: "11px 13px",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        fontSize: "14px", color: "#111", outline: "none",
        appearance: "none", WebkitAppearance: "none",
        boxShadow: errors[name] ? "0 0 0 3px rgba(231,76,60,.08)" : "none",
    });

    return (
        <div ref={pageRef} style={{ background: "#ffcccc", minHeight: "100vh", padding: "60px 24px", fontFamily: "'DM Sans', system-ui, sans-serif" }}>
            <style>{`
        .req-input:focus { border-color:#e74c3c !important; box-shadow:0 0 0 3px rgba(231,76,60,.08) !important; }
        .req-input::placeholder { color:#737d6b; }
        .req-input option { background:#fff; color:#111; }
        .bt { padding:10px 6px; border:1px solid #e5e5e5; background:#fff; border-radius:6px; font-family:'Playfair Display',serif; font-size:16px; font-weight:900; font-style:italic; color:#333; cursor:pointer; text-align:center; transition:all .22s cubic-bezier(.34,1.56,.64,1); }
        .bt:hover { border-color:#e74c3c; color:#e74c3c; }
        .bt.on { background:#e74c3c; border-color:#e74c3c; color:#fff; transform:scale(1.06); box-shadow:0 6px 18px rgba(231,76,60,.28); }
        .bt.err { border-color:#e74c3c; }
        .urg { padding:11px 10px; border:1px solid #e5e5e5; background:#fff; border-radius:6px; cursor:pointer; text-align:center; transition:all .22s ease; }
        .urg:hover { transform:translateY(-2px); }
        .urg.on { transform:translateY(-2px); }
        .urg.err { border-color:#e74c3c !important; }
        .nb { padding:12px 24px; border-radius:6px; font-size:13px; font-family:'DM Sans',system-ui,sans-serif; font-weight:600; letter-spacing:.6px; text-transform:uppercase; cursor:pointer; transition:all .22s ease; border:none; }
        .nb-back { background:transparent; color:#333; border:1px solid #e5e5e5 !important; }
        .nb-back:hover { border-color:#333 !important; color:#333; }
        .nb-next { background:#e74c3c; color:#fff; }
        .nb-next:hover { background:#c0392b; }
        .nb-next:active { transform:scale(.98); }
        .nb-next:disabled { background:#f0a09a; cursor:not-allowed; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .sp { width:14px; height:14px; border:2px solid rgba(255,255,255,.35); border-top-color:#fff; border-radius:50%; animation:spin .7s linear infinite; display:inline-block; vertical-align:middle; margin-right:6px; }
        @keyframes sosf { 0%,100%{opacity:1} 50%{opacity:.25} }
        .sos { animation:sosf 1s ease-in-out infinite; }
      `}</style>

            <div className="pt-2.5" style={{ maxWidth: "600px", margin: "0 auto" }}>

                {submitted ? (
                    /* ── SUCCESS ── */
                    <div style={{ textAlign: "center", padding: "60px 20px" }}>
                        <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#fff0f0", border: "1.5px solid #fecaca", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                                <path d="M16 3C16 3 4 10 4 19a12 12 0 0024 0C28 10 16 3 16 3z" stroke="#e74c3c" strokeWidth="1.5" />
                                <path d="M11 19l3.5 3.5L21 15" stroke="#e74c3c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(28px,5vw,42px)", fontWeight: 900, color: "#111", letterSpacing: "-1px", margin: "0 0 12px" }}>
                            Request <em style={{ color: "#e74c3c", fontStyle: "italic" }}>submitted.</em>
                        </h2>
                        <p style={{ color: "#333", fontSize: "14px", lineHeight: 1.8, fontWeight: 300, margin: "0 0 6px" }}>
                            Matching <strong style={{ color: "#e74c3c" }}>{form.bloodType}</strong> donors near <strong style={{ color: "#111" }}>{form.city}</strong>.
                        </p>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", justifyContent: "center", background: "#fff", border: "1px solid #f0e0e0", borderRadius: "8px", padding: "14px 18px", margin: "20px 0 28px" }}>
                            <div className="sos" style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#e74c3c", flexShrink: 0 }} />
                            <p style={{ fontSize: "13px", color: "#555", margin: 0 }}>
                                {donorsFound > 0
                                    ? <><strong style={{ color: "#111" }}>{donorsFound}</strong> compatible donor{donorsFound > 1 ? "s" : ""} found nearby!</>
                                    : <>Live matching active — avg response <strong style={{ color: "#111" }}>8 minutes</strong></>}
                            </p>
                        </div>
                        <button
                            onClick={() => { setSubmitted(false); setStep(0); setErrors({}); setForm(EMPTY); setApiError(""); setDonorsFound(0); }}
                            style={{ background: "#e74c3c", color: "#fff", border: "none", padding: "11px 28px", borderRadius: "6px", fontFamily: "'DM Sans',sans-serif", fontSize: "13px", fontWeight: 600, letterSpacing: ".6px", textTransform: "uppercase", cursor: "pointer" }}
                        >
                            New Request
                        </button>
                    </div>

                ) : (
                    <>
                        {/* Header */}
                        <div className="req-header" style={{ textAlign: "center", marginBottom: "32px" }}>
                            <p style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: "#e74c3c", marginBottom: "10px" }}>Blood Bridge</p>
                            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(30px,5vw,52px)", fontWeight: 900, color: "#111", letterSpacing: "-1.5px", lineHeight: 1, margin: "0 0 10px" }}>
                                Request <span style={{ color: "#163161", }}>Blood.</span>
                            </h1>
                            <p style={{ color: "#333", fontSize: "14px", fontWeight: 300, margin: 0 }}>
                                Fill in the details — we match a donor in under 8 minutes.
                            </p>
                        </div>

                        {/* Step indicator */}
                        <div style={{ display: "flex", alignItems: "center", marginBottom: "12px" }}>
                            {STEPS.map((s, i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", flex: i < STEPS.length - 1 ? 1 : "none" }}>
                                    <div style={{ width: "26px", height: "26px", borderRadius: "50%", background: i < step ? "#e74c3c" : i === step ? "#fff0f0" : "#fff", border: `1.5px solid ${i <= step ? "#e74c3c" : "#e5e5e5"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 700, color: i < step ? "#fff" : i === step ? "#e74c3c" : "#333", flexShrink: 0, transition: "all .3s ease" }}>
                                        {i < step ? "✓" : i + 1}
                                    </div>
                                    <span style={{ fontSize: "10px", color: i === step ? "#e74c3c" : "#333", fontWeight: i === step ? 600 : 400, letterSpacing: ".8px", textTransform: "uppercase", marginLeft: "5px", whiteSpace: "nowrap" }}>{s}</span>
                                    {i < STEPS.length - 1 && <div style={{ flex: 1, height: "1px", background: i < step ? "#e74c3c" : "#e5e5e5", margin: "0 8px", transition: "background .4s ease" }} />}
                                </div>
                            ))}
                        </div>

                        {/* Progress bar */}
                        <div style={{ height: "2px", background: "#f0e0e0", borderRadius: "1px", marginBottom: "20px", overflow: "hidden" }}>
                            <div className="req-bar-fill" style={{ height: "100%", background: "#e74c3c", width: "25%", borderRadius: "1px" }} />
                        </div>

                        {/* Form card */}
                        <div ref={formRef} style={{ background: "#fff", border: "1px solid #f0e0e0", borderRadius: "10px", padding: "28px 24px", opacity: 0 }}>
                            <form onSubmit={submit} noValidate>
                                <div className="req-panel">

                                    {/* ── STEP 0 — Patient ── */}
                                    {step === 0 && (
                                        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                            <div>
                                                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "20px", fontWeight: 900, color: "#111", letterSpacing: "-0.5px", margin: "0 0 2px" }}>Patient Details</h2>
                                                <p style={{ fontSize: "12px", color: "#333", margin: 0 }}>All fields are required.</p>
                                            </div>
                                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                                <div style={{ gridColumn: "1/-1" }}>
                                                    <L name="patientName">Patient Name</L>
                                                    <input className="req-input" style={inp("patientName")} name="patientName" type="text" placeholder="Sunita Sharma" value={form.patientName} onChange={handle} />
                                                </div>
                                                <div>
                                                    <L name="age">Age</L>
                                                    <input className="req-input" style={inp("age")} name="age" type="number" placeholder="35" min="1" max="120" value={form.age} onChange={handle} />
                                                </div>
                                                <div>
                                                    <L name="gender">Gender</L>
                                                    <select className="req-input" style={inp("gender")} name="gender" value={form.gender} onChange={handle}>
                                                        <option value="">Select…</option>
                                                        <option>Male</option><option>Female</option><option>Other</option>
                                                    </select>
                                                </div>
                                                <div style={{ gridColumn: "1/-1" }}>
                                                    <L name="relation">Your Relation to Patient</L>
                                                    <select className="req-input" style={inp("relation")} name="relation" value={form.relation} onChange={handle}>
                                                        <option value="">Select…</option>
                                                        {["Self", "Spouse", "Parent", "Child", "Sibling", "Friend", "Doctor", "Other"].map(r => <option key={r}>{r}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <L name="contactPhone">Contact Phone</L>
                                                    <input className="req-input" style={inp("contactPhone")} name="contactPhone" type="tel"
                                                        placeholder="9876543210" inputMode="numeric" maxLength={10}
                                                        value={form.contactPhone}
                                                        onChange={e => { const v = e.target.value.replace(/\D/g, "").slice(0, 10); setForm(p => ({ ...p, contactPhone: v })); setErrors(p => ({ ...p, contactPhone: "" })); }} />
                                                </div>
                                                <div>
                                                    <L name="contactEmail">Contact Email</L>
                                                    <input className="req-input" style={inp("contactEmail")} name="contactEmail" type="email"
                                                        placeholder="you@example.com"
                                                        value={form.contactEmail} onChange={handle} />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── STEP 1 — Blood ── */}
                                    {step === 1 && (
                                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                            <div>
                                                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "20px", fontWeight: 900, color: "#111", letterSpacing: "-0.5px", margin: "0 0 2px" }}>Blood Requirements</h2>
                                                <p style={{ fontSize: "12px", color: "#333", margin: 0 }}>All fields are required.</p>
                                            </div>

                                            <div>
                                                <L name="bloodType">Blood Type</L>
                                                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "7px", marginTop: "5px" }}>
                                                    {BLOOD_TYPES.map(bt => (
                                                        <div key={bt}
                                                            className={`bt${form.bloodType === bt ? " on" : ""}${errors.bloodType && form.bloodType === "" ? " err" : ""}`}
                                                            onClick={() => { setForm(p => ({ ...p, bloodType: bt })); setErrors(p => ({ ...p, bloodType: "" })); }}>
                                                            {bt}
                                                        </div>
                                                    ))}
                                                </div>
                                                {errors.bloodType && <p style={{ fontSize: "11px", color: "#e74c3c", margin: "5px 0 0" }}>{errors.bloodType}</p>}
                                            </div>

                                            <div>
                                                <L name="units">Units Needed: <strong style={{ color: "#e74c3c" }}>{form.units}</strong></L>
                                                <input type="range" min="1" max="10" step="1" name="units" value={form.units} onChange={handle}
                                                    style={{ width: "100%", accentColor: "#e74c3c", marginTop: "4px" }} />
                                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#333" }}>
                                                    <span>1</span><span>10 units</span>
                                                </div>
                                            </div>

                                            <div>
                                                <L name="urgency">Urgency Level</L>
                                                <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "7px", marginTop: "5px" }}>
                                                    {URGENCY.map(u => (
                                                        <div key={u.label}
                                                            className={`urg${form.urgency === u.label ? " on" : ""}${errors.urgency && !form.urgency ? " err" : ""}`}
                                                            style={{ borderColor: form.urgency === u.label ? u.color : errors.urgency ? "#e74c3c" : "#e5e5e5" }}
                                                            onClick={() => { setForm(p => ({ ...p, urgency: u.label })); setErrors(p => ({ ...p, urgency: "" })); }}>
                                                            <div style={{ fontSize: "13px", fontWeight: 600, color: form.urgency === u.label ? u.color : "#333" }}>{u.label}</div>
                                                            <div style={{ fontSize: "11px", color: "#333" }}>{u.sub}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                                {errors.urgency && <p style={{ fontSize: "11px", color: "#e74c3c", margin: "5px 0 0" }}>{errors.urgency}</p>}
                                            </div>

                                            <div>
                                                <L name="reason">Reason / Diagnosis</L>
                                                <select className="req-input" style={inp("reason")} name="reason" value={form.reason} onChange={handle}>
                                                    <option value="">Select…</option>
                                                    {["Surgery", "Accident", "Cancer Treatment", "Anaemia", "Childbirth", "Thalassemia", "Dengue", "Transplant", "Other"].map(r => <option key={r}>{r}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── STEP 2 — Hospital ── */}
                                    {step === 2 && (
                                        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                            <div>
                                                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "20px", fontWeight: 900, color: "#111", letterSpacing: "-0.5px", margin: "0 0 2px" }}>Hospital Details</h2>
                                                <p style={{ fontSize: "12px", color: "#333", margin: 0 }}>All fields are required.</p>
                                            </div>
                                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                                <div style={{ gridColumn: "1/-1" }}>
                                                    <L name="hospitalName">Hospital Name</L>
                                                    <input className="req-input" style={inp("hospitalName")} name="hospitalName" type="text" placeholder="Apollo Hospital" value={form.hospitalName} onChange={handle} />
                                                </div>
                                                <div style={{ gridColumn: "1/-1" }}>
                                                    <L name="ward">Ward / Room No.</L>
                                                    <input className="req-input" style={inp("ward")} name="ward" type="text" placeholder="ICU Ward 3 / Room 204" value={form.ward} onChange={handle} />
                                                </div>
                                                <div>
                                                    <L name="state">State</L>
                                                    <select className="req-input" style={inp("state")} name="state" value={form.state} onChange={handle}>
                                                        <option value="">Select…</option>
                                                        {STATES.map(s => <option key={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <L name="city">City</L>
                                                    <input className="req-input" style={inp("city")} name="city" type="text" placeholder="Delhi" value={form.city} onChange={handle} />
                                                </div>
                                                <div>
                                                    <L name="pincode">PIN Code</L>
                                                    <input className="req-input" style={inp("pincode")} name="pincode" type="text" placeholder="110001" maxLength={6} value={form.pincode} onChange={handle} />
                                                </div>
                                                <div>
                                                    <L name="doctorName">Doctor Name</L>
                                                    <input className="req-input" style={inp("doctorName")} name="doctorName" type="text" placeholder="Dr. Priya Mehta" value={form.doctorName} onChange={handle} />
                                                </div>
                                                <div>
                                                    <L name="doctorPhone">Doctor Phone</L>
                                                    <input className="req-input" style={inp("doctorPhone")} name="doctorPhone" type="tel"
                                                        placeholder="9876543210" inputMode="numeric" maxLength={10}
                                                        value={form.doctorPhone}
                                                        onChange={e => { const v = e.target.value.replace(/\D/g, "").slice(0, 10); setForm(p => ({ ...p, doctorPhone: v })); setErrors(p => ({ ...p, doctorPhone: "" })); }} />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── STEP 3 — Review ── */}
                                    {step === 3 && (
                                        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                            <div>
                                                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "20px", fontWeight: 900, color: "#111", letterSpacing: "-0.5px", margin: "0 0 2px" }}>Review & Submit</h2>
                                                <p style={{ fontSize: "12px", color: "#333", margin: 0 }}>Confirm your request details.</p>
                                            </div>
                                            <div style={{ background: "#fafafa", border: "1px solid #f0e0e0", borderRadius: "6px", overflow: "hidden" }}>
                                                {[
                                                    ["Patient", form.patientName],
                                                    ["Blood Type", form.bloodType],
                                                    ["Units", `${form.units} unit${+form.units > 1 ? "s" : ""}`],
                                                    ["Urgency", form.urgency],
                                                    ["Reason", form.reason],
                                                    ["Hospital", form.hospitalName],
                                                    ["Ward", form.ward],
                                                    ["Location", `${form.city}, ${form.state} — ${form.pincode}`],
                                                    ["Doctor", `${form.doctorName} · ${form.doctorPhone}`],
                                                    ["Contact", form.contactPhone],
                                                ].map(([k, v], i, arr) => (
                                                    <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 14px", borderBottom: i < arr.length - 1 ? "1px solid #f0e0e0" : "none", alignItems: "center", gap: "12px" }}>
                                                        <span style={{ fontSize: "10px", color: "#333", textTransform: "uppercase", letterSpacing: "1px", flexShrink: 0 }}>{k}</span>
                                                        <span style={{ fontSize: "13px", fontWeight: 600, color: "#111", textAlign: "right" }}>{v}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div style={{ background: "#fff5f5", border: "1px solid #fecaca", borderRadius: "6px", padding: "12px 14px" }}>
                                                <p style={{ fontSize: "12px", color: "#333", lineHeight: 1.7, margin: 0 }}>
                                                    I confirm this information is accurate. Blood Bridge will contact donors and share the hospital details provided.
                                                </p>
                                            </div>
                                            {apiError && (
                                                <div style={{ background: "#fff0f0", border: "1px solid #fecaca", borderRadius: "6px", padding: "10px 14px", fontSize: "13px", color: "#c0392b", display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6.5" stroke="#c0392b" /><path d="M7 4v4M7 9.5v.5" stroke="#c0392b" strokeWidth="1.2" strokeLinecap="round" /></svg>
                                                    {apiError}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Navigation */}
                                <div style={{ display: "flex", gap: "8px", marginTop: "20px", paddingTop: "16px", borderTop: "1px solid #f5f5f5" }}>
                                    {step > 0 && <button type="button" className="nb nb-back" onClick={back}>← Back</button>}
                                    {step < STEPS.length - 1
                                        ? <button type="button" className="nb nb-next" style={{ flex: 1 }} onClick={next}>{STEPS[step + 1]} →</button>
                                        : <button type="submit" className="nb nb-next" style={{ flex: 1 }} disabled={loading} onClick={submit}>
                                            {loading ? <><span className="sp" />Sending…</> : "Submit Request →"}
                                        </button>
                                    }
                                </div>
                            </form>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default BloodRequest;