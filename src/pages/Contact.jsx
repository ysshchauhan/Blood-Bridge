import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { postComment } from "../api/api";

gsap.registerPlugin(ScrollTrigger);

const contactInfo = [
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M4 4h14a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" stroke="#e74c3c" strokeWidth="1.5" />
                <path d="M2 6l9 7 9-7" stroke="#e74c3c" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        ),
        label: "Email Us",
        value: "support@bloodbridge.in",
        sub: "We reply within 2 hours",
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M4 2h4l2 5-2.5 1.5a11 11 0 005 5L14 11l5 2v4a2 2 0 01-2 2A17 17 0 012 4a2 2 0 012-2z" stroke="#e74c3c" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
        ),
        label: "Call Us",
        value: "+91 98765 43210",
        sub: "Mon–Sun · 9am to 9pm IST",
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="10" r="3" stroke="#e74c3c" strokeWidth="1.5" />
                <path d="M11 2C7.13 2 4 5.13 4 9c0 5.25 7 11 7 11s7-5.75 7-11c0-3.87-3.13-7-7-7z" stroke="#e74c3c" strokeWidth="1.5" />
            </svg>
        ),
        label: "Visit Us",
        value: "Nagpur, Maharashtra",
        sub: "Central India HQ · 440001",
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="9" stroke="#e74c3c" strokeWidth="1.5" />
                <path d="M11 6v5l3 3" stroke="#e74c3c" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        ),
        label: "Emergency",
        value: "1800-BLOOD-BB",
        sub: "Free helpline · 24 × 7",
    },
];

const reasons = [
    "Register as a Donor",
    "Request Blood",
    "Hospital Partnership",
    "Report an Issue",
    "Media / Press",
    "Other",
];

const Contact = () => {
    const sectionRef = useRef(null);
    const titleRef = useRef(null);
    const subRef = useRef(null);
    const leftRef = useRef(null);
    const formRef = useRef(null);

    const [form, setForm] = useState({ name: "", email: "", phone: "", reason: "", message: "" });
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await postComment(form);
            setSubmitted(true);
        } catch (error) {
            console.error("Error submitting form:", error);
            alert("Failed to send message. Please try again.");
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

            gsap.fromTo(".info-card",
                { x: -50, opacity: 0 },
                {
                    x: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power3.out",
                    scrollTrigger: { trigger: leftRef.current, start: "top 82%", toggleActions: "restart none none reset" }
                }
            );

            gsap.fromTo(formRef.current,
                { x: 60, opacity: 0 },
                {
                    x: 0, opacity: 1, duration: 0.9, ease: "power3.out",
                    scrollTrigger: { trigger: formRef.current, start: "top 82%", toggleActions: "restart none none reset" }
                }
            );

            ScrollTrigger.refresh();
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            ref={sectionRef}
            style={{ background: "#ffcccc", padding: "100px 40px", fontFamily: "'DM Sans', system-ui, sans-serif" }}
        >
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,900&family=DM+Sans:wght@300;400;500;600&display=swap');

        .info-card {
          background: #fff;
          border: 1px solid #f0e0e0;
          border-radius: 8px;
          padding: 22px 20px;
          display: flex;
          align-items: flex-start;
          gap: 16px;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1),
                      box-shadow 0.3s ease, border-color 0.3s ease;
          cursor: default;
        }

        .info-card:hover {
          transform: translateY(-5px);
          border-color: rgba(231,76,60,0.35);
          box-shadow: 0 12px 32px rgba(231,76,60,0.12);
        }

        .info-icon {
          width: 46px; height: 46px; border-radius: 50%;
          background: #fff0f0; border: 1px solid #fecaca;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: background 0.3s ease;
        }

        .info-card:hover .info-icon { background: #e74c3c; }
        .info-card:hover .info-icon svg path { stroke: #fff; }

        .form-input {
          width: 100%;
          background: #fff;
          border: 1px solid #f0e0e0;
          border-radius: 6px;
          padding: 13px 16px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #111;
          outline: none;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
          appearance: none;
        }

        .form-input:focus {
          border-color: #e74c3c;
          box-shadow: 0 0 0 3px rgba(231,76,60,0.08);
        }

        .form-input::placeholder { color: #bbb; }

        .form-label {
          display: block;
          font-size: 11px;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: #888;
          margin-bottom: 6px;
          font-weight: 500;
        }

        .submit-btn {
          width: 100%;
          background: #e74c3c;
          color: #fff;
          border: none;
          padding: 16px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: 6px;
          transition: background 0.3s ease, transform 0.2s ease;
          margin-top: 8px;
        }

        .submit-btn:hover  { background: #c0392b; }
        .submit-btn:active { transform: scale(0.98); }
        .submit-btn:disabled { background: #f0a09a; cursor: not-allowed; }

        .success-box {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 8px;
          padding: 40px 32px;
          text-align: center;
        }

        .social-pill {
          display: inline-flex; align-items: center; gap: 8px;
          background: #fff; border: 1px solid #f0e0e0;
          padding: 10px 18px; border-radius: 20px;
          font-size: 13px; color: #555; font-weight: 500;
          cursor: pointer; text-decoration: none;
          transition: border-color 0.25s ease, color 0.25s ease, transform 0.2s ease;
        }

        .social-pill:hover {
          border-color: #e74c3c; color: #e74c3c;
          transform: translateY(-2px);
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block; vertical-align: middle; margin-right: 8px;
        }
      `}</style>

            <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

                {/* ── HEADER ── */}
                <div style={{ textAlign: "center", marginBottom: "64px" }}>
                    <p style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: "#e74c3c", marginBottom: "14px" }}>
                        Get in Touch
                    </p>
                    <h1
                        ref={titleRef}
                        style={{
                            fontFamily: "'Playfair Display', serif",
                            fontSize: "clamp(38px, 5.5vw, 68px)",
                            fontWeight: 900, color: "#111",
                            lineHeight: 1.05, letterSpacing: "-2px",
                            textAlign: "center", margin: "0 auto 24px",
                            maxWidth: "820px", opacity: 0,
                        }}
                    >
                        We're here whenever
                        <br />
                        <span style={{ color: "#", }}>lives need us.</span>
                    </h1>
                    <p
                        ref={subRef}
                        style={{ color: "#888", fontSize: "15px", fontWeight: 300, maxWidth: "480px", margin: "0 auto", lineHeight: 1.8, opacity: 0 }}
                    >
                        Whether you want to donate, request blood, partner with us, or just say hello — we respond fast. Every message matters.
                    </p>
                </div>

                {/* ── MAIN GRID ── */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "32px", alignItems: "start" }}>

                    {/* ── LEFT — Info cards + socials ── */}
                    <div ref={leftRef} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

                        {contactInfo.map((c, i) => (
                            <div key={i} className="info-card">
                                <div className="info-icon">{c.icon}</div>
                                <div>
                                    <p style={{ fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase", color: "#e74c3c", margin: "0 0 4px" }}>
                                        {c.label}
                                    </p>
                                    <p style={{ fontSize: "15px", fontWeight: 600, color: "#111", margin: "0 0 2px" }}>
                                        {c.value}
                                    </p>
                                    <p style={{ fontSize: "12px", color: "#bbb", margin: 0 }}>{c.sub}</p>
                                </div>
                            </div>
                        ))}

                        {/* Divider */}
                        <div style={{ height: "1px", background: "#f0e0e0", margin: "8px 0" }} />

                        {/* Social links */}
                        <p style={{ fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "#bbb", margin: "0 0 10px" }}>
                            Follow Us
                        </p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                            {[
                                { label: "Instagram", href: "#" },
                                { label: "Twitter / X", href: "#" },
                                { label: "LinkedIn", href: "#" },
                                { label: "YouTube", href: "#" },
                            ].map((s, i) => (
                                <a key={i} href={s.href} className="social-pill">
                                    <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#e74c3c", display: "inline-block" }} />
                                    {s.label}
                                </a>
                            ))}
                        </div>

                        {/* Emergency strip */}
                        <div style={{
                            marginTop: "8px", background: "#111", borderRadius: "8px",
                            padding: "20px 22px", display: "flex", alignItems: "center", gap: "14px",
                        }}>
                            <div style={{
                                width: "10px", height: "10px", borderRadius: "50%", background: "#e74c3c",
                                flexShrink: 0, animation: "pulse 1.8s ease-in-out infinite",
                                boxShadow: "0 0 0 0 rgba(231,76,60,0.5)",
                            }} />
                            <style>{`@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(231,76,60,.5)}50%{box-shadow:0 0 0 7px rgba(231,76,60,0)}}`}</style>
                            <div>
                                <p style={{ fontSize: "12px", color: "#e74c3c", letterSpacing: "1px", textTransform: "uppercase", margin: "0 0 2px" }}>
                                    Blood Emergency?
                                </p>
                                <p style={{ fontSize: "14px", fontWeight: 600, color: "#f0ede8", margin: 0 }}>
                                    Call 1800-BLOOD-BB — Free · 24×7
                                </p>
                            </div>
                        </div>

                    </div>

                    {/* ── RIGHT — Form ── */}
                    <div
                        ref={formRef}
                        style={{
                            background: "#fff", border: "1px solid #f0e0e0",
                            borderRadius: "12px", padding: "40px 36px", opacity: 0,
                        }}
                    >
                        {submitted ? (
                            <div className="success-box">
                                <div style={{ fontSize: "48px", marginBottom: "16px" }}>
                                    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" style={{ margin: "0 auto", display: "block" }}>
                                        <circle cx="28" cy="28" r="26" stroke="#22c55e" strokeWidth="2" />
                                        <path d="M18 28l7 7 13-14" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "26px", fontWeight: 900, color: "#111", margin: "0 0 10px", letterSpacing: "-0.5px" }}>
                                    Message sent!
                                </h3>
                                <p style={{ color: "#888", fontSize: "14px", lineHeight: 1.8, margin: "0 0 24px" }}>
                                    Thank you for reaching out. Our team will get back to you within 2 hours. Every message matters to us.
                                </p>
                                <button
                                    onClick={() => { setSubmitted(false); setForm({ name: "", email: "", phone: "", reason: "", message: "" }); }}
                                    style={{
                                        background: "transparent", color: "#e74c3c",
                                        border: "1px solid #e74c3c", padding: "10px 28px",
                                        fontFamily: "'DM Sans', sans-serif", fontSize: "13px",
                                        fontWeight: 500, letterSpacing: "1px", textTransform: "uppercase",
                                        cursor: "pointer", borderRadius: "6px",
                                        transition: "all 0.3s ease",
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.background = "#e74c3c"; e.currentTarget.style.color = "#fff"; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#e74c3c"; }}
                                >
                                    Send Another
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

                                <div style={{ borderBottom: "1px solid #f0e0e0", paddingBottom: "20px", marginBottom: "4px" }}>
                                    <h2 style={{
                                        fontFamily: "'Playfair Display', serif",
                                        fontSize: "26px", fontWeight: 900, color: "#111",
                                        letterSpacing: "-0.8px", margin: "0 0 6px",
                                    }}>
                                        Send us a message
                                    </h2>
                                    <p style={{ fontSize: "13px", color: "#bbb", margin: 0 }}>
                                        Fill in the form — we'll respond within 2 hours.
                                    </p>
                                </div>

                                {/* Name + Phone */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                                    <div>
                                        <label className="form-label">Full Name</label>
                                        <input
                                            className="form-input"
                                            name="name" type="text"
                                            placeholder="Rahul Singh"
                                            value={form.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="form-label">Phone</label>
                                        <input
                                            className="form-input"
                                            name="phone" type="tel"
                                            placeholder="+91 98765 43210"
                                            value={form.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="form-label">Email Address</label>
                                    <input
                                        className="form-input"
                                        name="email" type="email"
                                        placeholder="rahul@example.com"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Reason */}
                                <div>
                                    <label className="form-label">Reason for Contact</label>
                                    <select
                                        className="form-input"
                                        name="reason"
                                        value={form.reason}
                                        onChange={handleChange}
                                        required
                                        style={{ cursor: "pointer" }}
                                    >
                                        <option value="" disabled>Select a reason…</option>
                                        {reasons.map((r, i) => (
                                            <option key={i} value={r}>{r}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Message */}
                                <div>
                                    <label className="form-label">Your Message</label>
                                    <textarea
                                        className="form-input"
                                        name="message"
                                        rows={5}
                                        placeholder="Tell us how we can help you…"
                                        value={form.message}
                                        onChange={handleChange}
                                        required
                                        style={{ resize: "vertical", minHeight: "120px" }}
                                    />
                                </div>

                                <button className="submit-btn" type="submit" disabled={loading}>
                                    {loading
                                        ? <><span className="spinner" />Sending…</>
                                        : "Send Message →"
                                    }
                                </button>

                                <p style={{ fontSize: "11px", color: "#ccc", textAlign: "center", margin: 0, letterSpacing: "0.3px" }}>
                                    Your data is safe with us · We never share your information
                                </p>

                            </form>
                        )}
                    </div>
                </div>

            </div>
        </section>
    );
};

export default Contact;