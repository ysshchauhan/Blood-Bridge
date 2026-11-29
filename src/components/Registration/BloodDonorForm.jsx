import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { registerDonor } from "../../api/api";

gsap.registerPlugin(ScrollTrigger);

const bloodTypes = ["A+", "A−", "B+", "B−", "O+", "O−", "AB+", "AB−"];
const states = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "J&K",
];

const steps = [
  { num: "01", label: "Personal Info" },
  { num: "02", label: "Medical Details" },
  { num: "03", label: "Location" },
  { num: "04", label: "Confirm" },
];

/* ── Validators ── */
const validators = {
  firstName: v => v.trim().length >= 2 ? null : "First name must be at least 2 characters",
  lastName: v => v.trim().length >= 2 ? null : "Last name must be at least 2 characters",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "Enter a valid email (e.g. name@example.com)",
  phone: v => /^[6-9]\d{9}$/.test(v.replace(/\D/g, "")) ? null : "Must be a valid 10-digit mobile number starting 6-9",
  dob: (v) => {
    if (!v) return "Date of birth is required";
    const age = (Date.now() - new Date(v)) / (365.25 * 24 * 3600 * 1000);
    if (age < 18) return "You must be at least 18 years old";
    if (age > 65) return "Donors must be 65 or younger";
    return null;
  },
  gender: v => v ? null : "Please select a gender",
  bloodType: v => v ? null : "Please select your blood type",
  weight: v => v && Number(v) >= 45 ? null : "Weight must be at least 45 kg",
  conditions: v => (v && v.length > 0) ? null : "Please select at least one option (or 'I am fit')",
  availability: v => v ? null : "Please select your availability",
  address: v => v.trim().length >= 5 ? null : "Enter a valid street address",
  city: v => v.trim().length >= 2 ? null : "Enter a valid city name",
  pincode: v => /^\d{6}$/.test(v.trim()) ? null : "PIN code must be exactly 6 digits",
  state: v => v ? null : "Please select a state",
};

/* Fields validated per step */
const stepFields = [
  ["firstName", "lastName", "email", "phone", "dob", "gender"],
  ["bloodType", "weight", "conditions", "availability"],
  ["address", "city", "pincode", "state"],
  [],
];

const Field = ({ label, children, required, error }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
    <label style={{ fontSize: "11px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#111", fontWeight: 700 }}>
      {label}{required && <span style={{ color: "#e74c3c", marginLeft: 3 }}>*</span>}
    </label>
    {children}
    {error && (
      <span style={{ fontSize: "12px", color: "#e74c3c", display: "flex", alignItems: "center", gap: "4px" }}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <circle cx="6" cy="6" r="5.5" stroke="#e74c3c" />
          <path d="M6 3.5v3M6 8.5v.5" stroke="#e74c3c" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        {error}
      </span>
    )}
  </div>
);

const BloodDonorForm = () => {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);
  const cardRef = useRef(null);
  const stepsRef = useRef(null);

  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [apiError, setApiError] = useState("");

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", dob: "", gender: "",
    bloodType: "", weight: "", lastDonated: "", conditions: [], availability: "",
    address: "", city: "", state: "", pincode: "",
    agree: false, emergency: false,
  });

  const set = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    setTouched(p => ({ ...p, [key]: true }));
    if (validators[key]) {
      const err = validators[key](val);
      setErrors(p => ({ ...p, [key]: err }));
    }
  };

  const DISEASES = ["Diabetes", "Hypertension", "Heart Disease", "HIV/AIDS", "Hepatitis"];

  const toggleCondition = (c) =>
    setForm(p => {
      if (c === "I am fit") {
        // Selecting 'I am fit' clears all diseases
        return { ...p, conditions: p.conditions.includes("I am fit") ? [] : ["I am fit"] };
      }
      // Selecting a disease removes 'I am fit' automatically
      const without = p.conditions.filter(x => x !== "I am fit" && x !== c);
      const next = p.conditions.includes(c) ? without : [...without, c];
      return { ...p, conditions: next };
    });

  /* Run validators for all fields in current step, return true if valid */
  const validateStep = () => {
    const fields = stepFields[step];
    const newErrors = {};
    let valid = true;
    const newTouched = {};
    fields.forEach(f => {
      newTouched[f] = true;
      if (validators[f]) {
        const err = validators[f](form[f]);
        if (err) { newErrors[f] = err; valid = false; }
      }
    });
    setErrors(p => ({ ...p, ...newErrors }));
    setTouched(p => ({ ...p, ...newTouched }));
    return valid;
  };

  const animateStepIn = () => {
    gsap.fromTo(".step-fields",
      { x: 40, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.55, ease: "power3.out" }
    );
  };

  const next = () => {
    if (!validateStep()) return;
    setStep(s => s + 1);
    setTimeout(animateStepIn, 10);
  };

  const back = () => { setStep(s => s - 1); setTimeout(animateStepIn, 10); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.agree) return;
    setLoading(true);
    setApiError("");

    try {
      const res = await registerDonor({
        name: `${form.firstName} ${form.lastName}`,
        phone: form.phone,
        bloodGroup: form.bloodType,
        pincode: form.pincode,
      });

      if (res.error) {
        setApiError(res.error);
      } else {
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
      gsap.fromTo(titleRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 1.1, ease: "power4.out",
          scrollTrigger: { trigger: titleRef.current, start: "top 85%", toggleActions: "restart none none reset" }
        }
      );
      gsap.fromTo(subRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8,
          scrollTrigger: { trigger: subRef.current, start: "top 88%", toggleActions: "restart none none reset" }
        }
      );
      gsap.fromTo(stepsRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, delay: 0.1,
          scrollTrigger: { trigger: stepsRef.current, start: "top 88%", toggleActions: "restart none none reset" }
        }
      );
      gsap.fromTo(cardRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: cardRef.current, start: "top 85%", toggleActions: "restart none none reset" }
        }
      );
      ScrollTrigger.refresh();
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => { animateStepIn(); }, [step]);

  const conditions = ["Diabetes", "Hypertension", "Heart Disease", "HIV/AIDS", "Hepatitis", "None of the above"];

  const inputClass = (field) =>
    `reg-input${touched[field] && errors[field] ? " reg-input--error" : touched[field] && !errors[field] && form[field] ? " reg-input--ok" : ""}`;

  return (
    <section
      ref={sectionRef}
      style={{ background: "#ffcccc", padding: "100px 40px", fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,900&family=DM+Sans:wght@300;400;500;600&display=swap');

        .reg-input {
          width: 100%; background: #FFF5F5;
          border: 1px solid #f0e0e0; border-radius: 8px;
          padding: 13px 16px;
          font-family: 'DM Sans', sans-serif; font-size: 14px; color: #111;
          outline: none;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
          box-sizing: border-box;
        }
        .reg-input:focus { border-color: #e74c3c; box-shadow: 0 0 0 3px rgba(231,76,60,0.09); background: #fff; }
        .reg-input::placeholder { color: #737d6b; }
        .reg-input--error { border-color: #e74c3c !important; background: #fff8f8 !important; }
        .reg-input--ok    { border-color: #27ae60 !important; }

        .blood-btn {
          padding: 10px 16px; border-radius: 8px; border: 1.5px solid #f0e0e0;
          background: #fff; font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 600; color: #333; cursor: pointer;
          transition: all 0.2s ease;
        }
        .blood-btn:hover { border-color: #e74c3c; color: #e74c3c; }
        .blood-btn.active { background: #e74c3c; border-color: #e74c3c; color: #fff; transform: scale(1.06); box-shadow: 0 4px 14px rgba(231,76,60,0.3); }

        .avail-btn {
          flex: 1; padding: 11px 10px; border-radius: 8px;
          border: 1.5px solid #f0e0e0; background: #fff;
          font-family: 'DM Sans', sans-serif; font-size: 13px;
          color: #333; cursor: pointer; text-align: center;
          transition: all 0.2s ease;
        }
        .avail-btn:hover { border-color: #e74c3c; color: #e74c3c; }
        .avail-btn.active { background: #e74c3c; border-color: #e74c3c; color: #fff; }

        .cond-btn {
          padding: 8px 14px; border-radius: 20px;
          border: 1px solid #f0e0e0; background: #fff;
          font-family: 'DM Sans', sans-serif; font-size: 12px;
          color: #333; cursor: pointer; transition: all 0.2s ease;
        }
        .cond-btn:hover { border-color: #e74c3c; color: #e74c3c; }
        .cond-btn.active { background: #fff0f0; border-color: #e74c3c; color: #e74c3c; font-weight: 600; }

        .step-dot {
          display: flex; align-items: center; justify-content: center;
          width: 36px; height: 36px; border-radius: 50%;
          font-size: 12px; font-weight: 700; flex-shrink: 0;
          transition: all 0.3s ease;
        }

        .nav-btn {
          padding: 14px 32px; border-radius: 8px;
          font-family: 'DM Sans', sans-serif; font-size: 14px;
          font-weight: 600; letter-spacing: 0.5px;
          cursor: pointer; transition: all 0.25s ease;
        }

        .progress-bar { height: 3px; background: #f0e0e0; border-radius: 2px; margin-bottom: 40px; overflow: hidden; }
        .progress-fill { height: 100%; background: #e74c3c; border-radius: 2px; transition: width 0.5s cubic-bezier(0.34,1.2,0.64,1); }

        .gender-btn {
          flex: 1; padding: 12px; border-radius: 8px;
          border: 1.5px solid #f0e0e0; background: #fff;
          font-family: 'DM Sans', sans-serif; font-size: 13px;
          color: #333; cursor: pointer; text-align: center;
          transition: all 0.2s ease;
        }
        .gender-btn:hover { border-color: #e74c3c; color: #e74c3c; }
        .gender-btn.active { background: #fff0f0; border-color: #e74c3c; color: #e74c3c; font-weight: 600; }
        .gender-btn--error { border-color: #e74c3c !important; }

        .selector-group--error .blood-btn,
        .selector-group--error .avail-btn {
          border-color: #f9c0c0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.4); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; vertical-align: middle; margin-right: 8px; }

        @keyframes checkPop { 0% { transform: scale(0); opacity: 0; } 70% { transform: scale(1.2); } 100% { transform: scale(1); opacity: 1; } }
        .check-anim { animation: checkPop 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards; }

        .error-banner {
          background: #fff0f0; border: 1px solid #fecaca; border-radius: 8px;
          padding: 10px 14px; font-size: 13px; color: #c0392b;
          display: flex; align-items: center; gap: 8px;
        }
      `}</style>

      <div style={{ maxWidth: "720px", margin: "0 auto" }}>

        {/* ── HEADER ── */}
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: "#e74c3c", marginBottom: "14px" }}>
            Join the Network
          </p>
          <h1 ref={titleRef} style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(36px, 5.5vw, 64px)", fontWeight: 900, color: "#111", lineHeight: 1.05, letterSpacing: "-2px", margin: "0 auto 18px", opacity: 0 }}>
            Become a <span style={{ color: "#163161" }}>Donor.</span><br />Save a Life.
          </h1>
          <p ref={subRef} style={{ color: "#333", fontSize: "15px", fontWeight: 300, maxWidth: "480px", margin: "0 auto", lineHeight: 1.8, opacity: 0 }}>
            Register in under 3 minutes. Get matched with patients near you and receive a <strong style={{ color: "#e74c3c" }}>free monthly health checkup</strong> as our thank-you.
          </p>
        </div>

        {/* ── STEP INDICATORS ── */}
        <div ref={stepsRef} style={{ display: "flex", alignItems: "center", marginBottom: "12px", opacity: 0 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div className="step-dot" style={{ background: i <= step ? "#e74c3c" : "#f0e0e0", color: i <= step ? "#fff" : "#333", boxShadow: i === step ? "0 0 0 4px rgba(231,76,60,0.15)" : "none" }}>
                  {i < step
                    ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7l3.5 3.5L12 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    : s.num}
                </div>
                <span style={{ fontSize: "12px", fontWeight: i === step ? 600 : 400, color: i === step ? "#111" : "#333", display: window.innerWidth > 480 ? "block" : "none" }}>
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div style={{ flex: 1, height: "1px", margin: "0 12px", background: i < step ? "#e74c3c" : "#f0e0e0", transition: "background 0.4s ease" }} />
              )}
            </div>
          ))}
        </div>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(step / (steps.length - 1)) * 100}%` }} />
        </div>

        {/* ── FORM CARD ── */}
        <div ref={cardRef} style={{ background: "#fff", border: "1px solid #f0e0e0", borderRadius: "16px", padding: "48px 44px", opacity: 0, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: "#e74c3c" }} />

          {submitted ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div className="check-anim" style={{ marginBottom: "24px" }}>
                <svg width="72" height="72" viewBox="0 0 72 72" fill="none" style={{ margin: "0 auto", display: "block" }}>
                  <circle cx="36" cy="36" r="34" fill="#fff0f0" stroke="#e74c3c" strokeWidth="2" />
                  <path d="M22 36l10 10 18-20" stroke="#e74c3c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", fontWeight: 900, color: "#111", letterSpacing: "-1px", margin: "0 0 12px" }}>
                You're a <em style={{ color: "#e74c3c" }}>Donor!</em>
              </h2>
              <p style={{ color: "#333", fontSize: "15px", lineHeight: 1.8, maxWidth: "400px", margin: "0 auto 28px" }}>
                Welcome to Blood Bridge. Your profile is being verified. You'll receive a confirmation on <strong style={{ color: "#111" }}>{form.email}</strong> within 30 minutes.
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                {["Free checkup booked", "Profile verified soon", "Match alerts active"].map((t, i) => (
                  <span key={i} style={{ fontSize: "12px", background: "#fff0f0", color: "#e74c3c", border: "1px solid #fecaca", padding: "5px 14px", borderRadius: "20px" }}>✓ {t}</span>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={step === 3 ? handleSubmit : e => e.preventDefault()}>
              <div className="step-fields">

                {/* ── STEP 0 — Personal Info ── */}
                {step === 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 900, color: "#111", margin: "0 0 4px", letterSpacing: "-0.5px" }}>Personal Information</h2>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      <Field label="First Name" required error={touched.firstName && errors.firstName}>
                        <input className={inputClass("firstName")} placeholder="Rahul" value={form.firstName}
                          onChange={e => set("firstName", e.target.value)}
                          onBlur={() => { setTouched(p => ({ ...p, firstName: true })); setErrors(p => ({ ...p, firstName: validators.firstName(form.firstName) })); }} />
                      </Field>
                      <Field label="Last Name" required error={touched.lastName && errors.lastName}>
                        <input className={inputClass("lastName")} placeholder="Jaiswal" value={form.lastName}
                          onChange={e => set("lastName", e.target.value)}
                          onBlur={() => { setTouched(p => ({ ...p, lastName: true })); setErrors(p => ({ ...p, lastName: validators.lastName(form.lastName) })); }} />
                      </Field>
                    </div>
                    <Field label="Email Address" required error={touched.email && errors.email}>
                      <input className={inputClass("email")} type="text" placeholder="rahul@example.com"
                        value={form.email} onChange={e => set("email", e.target.value)}
                        onBlur={() => { setTouched(p => ({ ...p, email: true })); setErrors(p => ({ ...p, email: validators.email(form.email) })); }} />
                    </Field>
                    <Field label="Phone Number" required error={touched.phone && errors.phone}>
                      <input className={inputClass("phone")} type="tel" placeholder="9876543210"
                        value={form.phone}
                        onChange={e => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        onBlur={() => { setTouched(p => ({ ...p, phone: true })); setErrors(p => ({ ...p, phone: validators.phone(form.phone) })); }}
                        maxLength={10} inputMode="numeric" />
                      {!errors.phone && !touched.phone && (
                        <span style={{ fontSize: "11px", color: "#555" }}>10-digit mobile number (digits only)</span>
                      )}
                    </Field>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      <Field label="Date of Birth" required error={touched.dob && errors.dob}>
                        <input className={inputClass("dob")} type="date" value={form.dob}
                          max={new Date().toISOString().split("T")[0]}
                          onChange={e => set("dob", e.target.value)}
                          onBlur={() => { setTouched(p => ({ ...p, dob: true })); setErrors(p => ({ ...p, dob: validators.dob(form.dob) })); }} />
                        {!errors.dob && !touched.dob && (
                          <span style={{ fontSize: "11px", color: "#555" }}>Age must be 18–65</span>
                        )}
                      </Field>
                      <Field label="Gender" required error={touched.gender && errors.gender}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          {["Male", "Female", "Other"].map(g => (
                            <button key={g} type="button"
                              className={`gender-btn${form.gender === g ? " active" : ""}${touched.gender && errors.gender ? " gender-btn--error" : ""}`}
                              onClick={() => set("gender", g)}>{g}</button>
                          ))}
                        </div>
                      </Field>
                    </div>
                  </div>
                )}

                {/* ── STEP 1 — Medical Details ── */}
                {step === 1 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 900, color: "#111", margin: "0 0 4px", letterSpacing: "-0.5px" }}>Medical Details</h2>
                    <Field label="Blood Type" required error={touched.bloodType && errors.bloodType}>
                      <div className={touched.bloodType && errors.bloodType ? "selector-group--error" : ""} style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px" }}>
                        {bloodTypes.map(bt => (
                          <button key={bt} type="button"
                            className={`blood-btn${form.bloodType === bt ? " active" : ""}`}
                            onClick={() => set("bloodType", bt)}>{bt}</button>
                        ))}
                      </div>
                    </Field>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      <Field label="Weight (kg)" required error={touched.weight && errors.weight}>
                        <input className={inputClass("weight")} type="number" placeholder="65" min="45" max="200"
                          value={form.weight} onChange={e => set("weight", e.target.value)}
                          onBlur={() => { setTouched(p => ({ ...p, weight: true })); setErrors(p => ({ ...p, weight: validators.weight(form.weight) })); }} />
                        {!errors.weight && !touched.weight && (
                          <span style={{ fontSize: "11px", color: "#333" }}>Minimum 45 kg to donate</span>
                        )}
                      </Field>
                      <Field label="Last Donation Date">
                        <input className="reg-input" type="date" value={form.lastDonated}
                          max={new Date().toISOString().split("T")[0]}
                          onChange={e => set("lastDonated", e.target.value)} />
                      </Field>
                    </div>
                    <Field label="Any Existing Conditions?" required error={touched.conditions && errors.conditions}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px" }}>
                        {DISEASES.map(c => {
                          const isSelected = form.conditions.includes(c);
                          const isFitSelected = form.conditions.includes("I am fit");
                          const disabled = isFitSelected;
                          return (
                            <button key={c} type="button"
                              className={`cond-btn${isSelected ? " active" : ""}`}
                              style={disabled ? { opacity: 0.4, cursor: "not-allowed" } : {}}
                              onClick={() => !disabled && toggleCondition(c)}>{c}</button>
                          );
                        })}
                        {/* I am fit — disabled if any disease is selected */}
                        {(() => {
                          const hasDiseases = DISEASES.some(d => form.conditions.includes(d));
                          const isSelected = form.conditions.includes("I am fit");
                          return (
                            <button type="button"
                              className={`cond-btn${isSelected ? " active" : ""}`}
                              style={hasDiseases ? { opacity: 0.4, cursor: "not-allowed", textDecoration: "line-through" } : {}}
                              title={hasDiseases ? "Remove all disease conditions first" : ""}
                              onClick={() => !hasDiseases && toggleCondition("I am fit")}>I am fit</button>
                          );
                        })()}
                      </div>
                    </Field>
                    <Field label="Availability to Donate" required error={touched.availability && errors.availability}>
                      <div className={touched.availability && errors.availability ? "selector-group--error" : ""} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {["Anytime", "Weekdays", "Weekends", "Emergencies Only"].map(a => (
                          <button key={a} type="button"
                            className={`avail-btn${form.availability === a ? " active" : ""}`}
                            onClick={() => set("availability", a)}>{a}</button>
                        ))}
                      </div>
                    </Field>
                  </div>
                )}

                {/* ── STEP 2 — Location ── */}
                {step === 2 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 900, color: "#111", margin: "0 0 4px", letterSpacing: "-0.5px" }}>Your Location</h2>
                    <p style={{ fontSize: "13px", color: "#333", margin: 0 }}>Used only to match you with nearby patients. Never shared publicly.</p>
                    <Field label="Street Address" required error={touched.address && errors.address}>
                      <input className={inputClass("address")} placeholder="123 MG Road, Flat 4B"
                        value={form.address} onChange={e => set("address", e.target.value)}
                        onBlur={() => { setTouched(p => ({ ...p, address: true })); setErrors(p => ({ ...p, address: validators.address(form.address) })); }} />
                    </Field>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      <Field label="City" required error={touched.city && errors.city}>
                        <input className={inputClass("city")} placeholder="New Delhi"
                          value={form.city} onChange={e => set("city", e.target.value)}
                          onBlur={() => { setTouched(p => ({ ...p, city: true })); setErrors(p => ({ ...p, city: validators.city(form.city) })); }} />
                      </Field>
                      <Field label="PIN Code" required error={touched.pincode && errors.pincode}>
                        <input className={inputClass("pincode")} type="text" placeholder="110001"
                          value={form.pincode}
                          onChange={e => { const v = e.target.value.replace(/\D/g, "").slice(0, 6); set("pincode", v); }}
                          onBlur={() => { setTouched(p => ({ ...p, pincode: true })); setErrors(p => ({ ...p, pincode: validators.pincode(form.pincode) })); }}
                          maxLength={6} inputMode="numeric" />
                        {!errors.pincode && !touched.pincode && (
                          <span style={{ fontSize: "11px", color: "#333" }}>6-digit PIN code</span>
                        )}
                      </Field>
                    </div>
                    <Field label="State" required error={touched.state && errors.state}>
                      <select className={inputClass("state")} value={form.state}
                        onChange={e => set("state", e.target.value)}
                        onBlur={() => { setTouched(p => ({ ...p, state: true })); setErrors(p => ({ ...p, state: validators.state(form.state) })); }}
                        style={{ cursor: "pointer", appearance: "none" }}>
                        <option value="" disabled>Select your state…</option>
                        {states.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </Field>
                  </div>
                )}

                {/* ── STEP 3 — Review & Confirm ── */}
                {step === 3 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 900, color: "#111", margin: "0 0 4px", letterSpacing: "-0.5px" }}>Review & Confirm</h2>
                    <div style={{ background: "#FFF5F5", border: "1px solid #f0e0e0", borderRadius: "10px", padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
                      {[
                        ["Name", `${form.firstName} ${form.lastName}`],
                        ["Email", form.email],
                        ["Phone", form.phone],
                        ["Blood Type", form.bloodType],
                        ["Weight", form.weight ? `${form.weight} kg` : "—"],
                        ["City", `${form.city}, ${form.state}`],
                        ["Availability", form.availability],
                      ].map(([k, v]) => (
                        <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f0e0e0", paddingBottom: "10px" }}>
                          <span style={{ fontSize: "12px", color: "#333", textTransform: "uppercase", letterSpacing: "1px" }}>{k}</span>
                          <span style={{ fontSize: "14px", color: "#111", fontWeight: 500 }}>{v || "—"}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {[
                        { key: "agree", text: "I confirm all information provided is accurate and I am medically eligible to donate blood." },
                        { key: "emergency", text: "I am willing to be contacted for emergency blood requests in my area." },
                      ].map(({ key, text }) => (
                        <label key={key} style={{ display: "flex", alignItems: "flex-start", gap: "12px", cursor: "pointer" }}>
                          <div onClick={() => set(key, !form[key])} style={{ width: "20px", height: "20px", borderRadius: "5px", flexShrink: 0, marginTop: "1px", border: form[key] ? "none" : "1.5px solid #f0e0e0", background: form[key] ? "#e74c3c" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s ease" }}>
                            {form[key] && <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                          </div>
                          <span style={{ fontSize: "13px", color: "#666", lineHeight: 1.6 }}>{text}</span>
                        </label>
                      ))}
                    </div>
                    {!form.agree && (
                      <div className="error-banner">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6.5" stroke="#c0392b" /><path d="M7 4v4M7 9.5v.5" stroke="#c0392b" strokeWidth="1.2" strokeLinecap="round" /></svg>
                        You must confirm the accuracy checkbox to submit.
                      </div>
                    )}
                    {apiError && (
                      <div className="error-banner">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6.5" stroke="#c0392b" /><path d="M7 4v4M7 9.5v.5" stroke="#c0392b" strokeWidth="1.2" strokeLinecap="round" /></svg>
                        {apiError}
                      </div>
                    )}
                    <div style={{ background: "#111", borderRadius: "10px", padding: "18px 20px", display: "flex", alignItems: "center", gap: "14px" }}>
                      <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#e74c3c", flexShrink: 0 }} />
                      <p style={{ margin: 0, fontSize: "13px", color: "#333", lineHeight: 1.6 }}>
                        After your first donation, your <strong style={{ color: "#f0ede8" }}>free monthly health checkup</strong> at 500+ partner hospitals activates automatically.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* ── NAVIGATION ── */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "36px", paddingTop: "24px", borderTop: "1px solid #f0e0e0" }}>
                {step > 0 ? (
                  <button type="button" className="nav-btn" onClick={back}
                    style={{ background: "transparent", color: "#333", border: "1px solid #e5e5e5" }}>
                    ← Back
                  </button>
                ) : <div />}

                {step < 3 ? (
                  <button type="button" className="nav-btn" onClick={next}
                    style={{ background: "#e74c3c", color: "#fff", border: "none", boxShadow: "0 4px 16px rgba(231,76,60,0.3)" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#c0392b"}
                    onMouseLeave={e => e.currentTarget.style.background = "#e74c3c"}>
                    Continue →
                  </button>
                ) : (
                  <button type="submit" className="nav-btn"
                    disabled={loading || !form.agree}
                    style={{ background: form.agree ? "#e74c3c" : "#f0a09a", color: "#fff", border: "none", cursor: form.agree ? "pointer" : "not-allowed", boxShadow: form.agree ? "0 4px 16px rgba(231,76,60,0.3)" : "none" }}>
                    {loading ? <><span className="spinner" />Registering…</> : "Register Now →"}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        <p style={{ textAlign: "center", color: "#333", fontSize: "12px", marginTop: "20px", letterSpacing: "0.3px" }}>
          Your data is safe and never sold · Blood Bridge · India
        </p>
      </div>
    </section>
  );
};

export default BloodDonorForm;