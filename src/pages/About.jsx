import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom"; gsap.registerPlugin(ScrollTrigger);

const stats = [
    { num: "2,400", suffix: "+", label: "Verified Donors" },
    { num: "28", suffix: "+", label: "States Covered" },
    { num: "5,000", suffix: "+", label: "Lives Saved" },
    { num: "8", suffix: "m", label: "Avg Response Time" },
];

const values = [
    {
        title: "Speed",
        desc: "From SOS request to confirmed donor in under 8 minutes. Every second matters when lives are at stake.",
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="9" stroke="#e74c3c" strokeWidth="1.5" />
                <path d="M11 6v5l3 3" stroke="#e74c3c" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        ),
    },
    {
        title: "Trust",
        desc: "Every donor is verified. Every donation is tracked. Complete transparency from collection to transfusion.",
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M11 2l2.5 5 5.5.8-4 3.9.9 5.5L11 14.5l-4.9 2.7.9-5.5L3 7.8l5.5-.8L11 2z" stroke="#e74c3c" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        title: "Reach",
        desc: "From Leh to Trivandrum — Blood Bridge covers all 28 states. No location is too remote to be connected.",
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="10" r="3" stroke="#e74c3c" strokeWidth="1.5" />
                <path d="M11 2C7.13 2 4 5.13 4 9c0 5.25 7 11 7 11s7-5.75 7-11c0-3.87-3.13-7-7-7z" stroke="#e74c3c" strokeWidth="1.5" />
            </svg>
        ),
    },
    {
        title: "Reward",
        desc: "Donors receive a free full-body health checkup every month at 500+ partner hospitals — no hidden charges.",
        icon: (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M11 3C11 3 3 7 3 13a8 8 0 0016 0C19 7 11 3 11 3z" stroke="#e74c3c" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M8 13h6M11 10v6" stroke="#e74c3c" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        ),
    },
];

const About = () => {
    const sectionRef = useRef(null);
    const badgeRef = useRef(null);
    const titleRef = useRef(null);
    const paraRefs = useRef([]);
    const highlightRef = useRef(null);
    const statsRef = useRef(null);
    const valuesRef = useRef(null);
    const missionRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {

            // Badge
            gsap.fromTo(badgeRef.current,
                { y: 20, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 0.7,
                    scrollTrigger: { trigger: badgeRef.current, start: "top 85%", toggleActions: "restart none none reset" }
                }
            );

            // Title
            gsap.fromTo(titleRef.current,
                { y: 60, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 1.1, ease: "power4.out",
                    scrollTrigger: { trigger: titleRef.current, start: "top 85%", toggleActions: "restart none none reset" }
                }
            );

            // Paragraphs
            paraRefs.current.forEach((el, i) => {
                if (!el) return;
                gsap.fromTo(el,
                    { y: 30, opacity: 0 },
                    {
                        y: 0, opacity: 1, duration: 0.8, delay: i * 0.12,
                        scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "restart none none reset" }
                    }
                );
            });

            // Highlight box
            gsap.fromTo(highlightRef.current,
                { y: 40, opacity: 0, scale: 0.97 },
                {
                    y: 0, opacity: 1, scale: 1, duration: 1, ease: "power3.out",
                    scrollTrigger: { trigger: highlightRef.current, start: "top 85%", toggleActions: "restart none none reset" }
                }
            );

            // Stats
            gsap.fromTo(".about-stat",
                { y: 50, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power3.out",
                    scrollTrigger: { trigger: statsRef.current, start: "top 85%", toggleActions: "restart none none reset" }
                }
            );

            // Values
            gsap.fromTo(".value-card",
                { y: 60, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 0.75, stagger: 0.12, ease: "power3.out",
                    scrollTrigger: { trigger: valuesRef.current, start: "top 82%", toggleActions: "restart none none reset" }
                }
            );

            // Mission
            gsap.fromTo(missionRef.current,
                { y: 40, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 1, ease: "power3.out",
                    scrollTrigger: { trigger: missionRef.current, start: "top 88%", toggleActions: "restart none none reset" }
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

        .highlight-box {
          background: #111;
          border-radius: 4px;
          padding: 48px 44px;
          position: relative;
          overflow: hidden;
        }

        .highlight-box::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(to right, #e74c3c, #c0392b);
        }

        .highlight-box::after {
          content: '"';
          position: absolute;
          right: 32px; top: 12px;
          font-family: 'Playfair Display', serif;
          font-size: 120px;
          color: rgba(231,76,60,0.08);
          line-height: 1;
          pointer-events: none;
        }

        .value-card {
          background: #fff;
          border: 1px solid #f0e0e0;
          border-radius: 4px;
          padding: 28px 24px;
          display: flex;
          align-items: flex-start;
          gap: 16px;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1),
                      box-shadow 0.3s ease,
                      border-color 0.3s ease;
        }

        .value-card:hover {
          transform: translateY(-6px);
          border-color: rgba(231,76,60,0.3);
          box-shadow: 0 12px 36px rgba(231,76,60,0.12);
        }

        .value-icon {
          width: 44px; height: 44px;
          border-radius: 50%;
          background: #fff0f0;
          border: 1px solid #fecaca;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: background 0.3s ease;
        }

        .value-card:hover .value-icon {
          background: #e74c3c;
        }

        .value-card:hover .value-icon svg path,
        .value-card:hover .value-icon svg circle {
          stroke: #fff;
        }

        .about-stat {
          text-align: center;
          padding: 32px 16px;
          border-right: 1px solid #f0e0e0;
          flex: 1;
        }

        .about-stat:last-child { border-right: none; }

        .stat-number {
          font-family: 'Playfair Display', serif;
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 900;
          color: #111;
          line-height: 1;
        }

        .stat-suffix { color: #e74c3c; }

        .stat-label {
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #aaa;
          margin-top: 6px;
        }

        .divider-line {
          width: 48px;
          height: 2px;
          background: #e74c3c;
          margin: 20px auto;
          border-radius: 2px;
        }

        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(231,76,60,0.3); }
          50%       { box-shadow: 0 0 0 8px rgba(231,76,60,0); }
        }
      `}</style>

            <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

                {/* ── BADGE ── */}
                <div ref={badgeRef} style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
                    <span style={{
                        display: "inline-flex", alignItems: "center", gap: "8px",
                        background: "#fff", border: "1px solid #fecaca",
                        padding: "6px 18px", borderRadius: "20px",
                        fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "#e74c3c",
                    }}>
                        <span style={{
                            width: "6px", height: "6px", borderRadius: "50%", background: "#e74c3c",
                            display: "inline-block", animation: "pulseGlow 1.8s ease-in-out infinite",
                        }} />
                        About Blood Bridge
                    </span>
                </div>

                {/* ── TITLE ── */}
                <h1
                    ref={titleRef} className=" text-[#163161] text-center"
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: "clamp(40px,6vw,72px)",
                        fontWeight: 900,

                    }}
                >
                    <span className=" text-black"> We didn't</span> build an app.
                    <br />
                    We built a{" "}
                    <span className=" text-black text-simple">lifeline.</span>
                </h1>

                <div className="divider-line" />

                {/* ── PARAGRAPHS ── */}
                <div style={{ maxWidth: "720px", margin: "0 auto 64px", textAlign: "center" }}>
                    <p
                        ref={el => paraRefs.current[0] = el}
                        style={{ color: "#555", fontSize: "16px", lineHeight: 1.9, fontWeight: 300, marginBottom: "18px", opacity: 0 }}
                    >
                        India faces a shortage of nearly <strong style={{ color: "#111", fontWeight: 500 }}>1 million blood units every year</strong>. People die in hospital corridors not because blood doesn't exist — but because no one could find the right donor fast enough. Blood Bridge was built to end that delay.
                    </p>

                    <p
                        ref={el => paraRefs.current[1] = el}
                        style={{ color: "#555", fontSize: "16px", lineHeight: 1.9, fontWeight: 300, marginBottom: "18px", opacity: 0 }}
                    >
                        We are a <strong style={{ color: "#111", fontWeight: 500 }}>real-time blood donor matching platform</strong> connecting patients, hospitals, and verified donors across all 28 states of India. From the Himalayan valleys of Leh to the southern tip of Trivandrum — our network reaches every corner.
                    </p>

                    <p
                        ref={el => paraRefs.current[2] = el}
                        style={{ color: "#555", fontSize: "16px", lineHeight: 1.9, fontWeight: 300, opacity: 0 }}
                    >
                        One tap sends an emergency alert to every compatible donor within 15 km. Our AI matches blood type, location, and health history in seconds. The right person arrives at the right hospital — before it's too late.
                    </p>
                </div>

                {/* ── STATS ── */}
                {/* <div
                    ref={statsRef}
                    style={{
                        display: "flex", flexWrap: "wrap",
                        background: "#fff", border: "1px solid #f0e0e0",
                        borderRadius: "4px", marginBottom: "64px", overflow: "hidden",
                    }}
                >
                    {stats.map((s, i) => (
                        <div key={i} className="about-stat">
                            <div className="stat-number">
                                {s.num}<span className="stat-suffix">{s.suffix}</span>
                            </div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    ))}
                </div> */}

                {/* ── HIGHLIGHT BOX — Free Checkup ── */}
                <div ref={highlightRef} className="highlight-box  " style={{ marginBottom: "64px", opacity: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "20px", flexWrap: "wrap" }}>
                        <div style={{ flex: 1, minWidth: "260px" }}>
                            <span style={{
                                display: "inline-block", fontSize: "10px", letterSpacing: "2px",
                                textTransform: "uppercase", color: "#e74c3c",
                                border: "1px solid rgba(231,76,60,0.3)", padding: "3px 12px",
                                borderRadius: "20px", marginBottom: "20px",
                            }}>
                                Exclusive Donor Reward
                            </span>

                            <h2 style={{
                                fontFamily: "'Playfair Display', serif",
                                fontSize: "clamp(28px, 3.5vw, 46px)",
                                fontWeight: 900, color: "#f0ede8",
                                lineHeight: 1.1, letterSpacing: "-1.5px",
                                margin: "0 0 20px",
                            }}>
                                Donate Blood.{" "}
                                <span style={{ color: "#163161" }}>Get a Free</span>
                                <br />
                                Health Checkup.{" "}
                                <em style={{ color: "#163161" }}>One Month.</em>
                            </h2>

                            <p style={{ color: "#888", fontSize: "15px", lineHeight: 1.85, fontWeight: 300, maxWidth: "480px", margin: "0 0 28px" }}>
                                Every Blood Bridge donor receives a <strong style={{ color: "#f0ede8", fontWeight: 500 }}>complete body health checkup — free of charge — every single month</strong> at 500+ partner hospitals across India. CBC, sugar, cholesterol, liver function, ECG, doctor consultation — all included. You give life. We give you health.
                            </p>

                            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                                {["Full Blood Test Panel", "ECG & Vitals", "Doctor Consultation", "Digital Health Report", "Priority Appointment"].map((item, i) => (
                                    <span key={i} style={{
                                        fontSize: "11px", background: "rgba(231,76,60,0.12)",
                                        color: "#e74c3c", border: "1px solid rgba(231,76,60,0.2)",
                                        padding: "5px 12px", borderRadius: "20px",
                                    }}>
                                        ✓ {item}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Right — Visual */}
                        {/* <div style={{
                            flexShrink: 0, width: "180px",
                            display: "flex", flexDirection: "column", gap: "12px",
                            alignSelf: "center",
                        }}>
                            {[
                                { label: "Apollo", color: "#e74c3c" },
                                { label: "Fortis", color: "#c0392b" },
                                { label: "AIIMS", color: "#e74c3c" },
                                { label: "Medanta", color: "#c0392b" },
                                { label: "+ 20 more", color: "#888" },
                            ].map((h, i) => (
                                <div key={i} style={{
                                    background: "#1a1a1a", border: "1px solid #2a2a2a",
                                    borderRadius: "4px", padding: "10px 14px",
                                    display: "flex", alignItems: "center", gap: "10px",
                                }}>
                                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: h.color, flexShrink: 0 }} />
                                    <span style={{ fontSize: "12px", color: "#888", fontWeight: 400 }}>{h.label}</span>
                                </div>
                            ))}
                        </div> */}
                    </div>
                </div>

                {/* ── VALUES ── */}
                <div ref={valuesRef}>
                    <p style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: "#e74c3c", marginBottom: "12px", textAlign: "center" }}>
                        Our Values
                    </p>
                    <h2 className=" text-[#163161]" style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: "clamp(40px,6vw,72px)",

                        fontWeight: 900,
                        letterSpacing: "-1.5px", textAlign: "center",
                        margin: "0 0 40px",
                    }}>
                        <span className=" text-black">What we</span> stand for.
                    </h2>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                        gap: "14px",
                    }}>
                        {values.map((v, i) => (
                            <div key={i} className="value-card">
                                <div className="value-icon">{v.icon}</div>
                                <div>
                                    <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#111", margin: "0 0 8px", letterSpacing: "-0.3px" }}>
                                        {v.title}
                                    </h3>
                                    <p style={{ fontSize: "13px", color: "#888", lineHeight: 1.8, fontWeight: 300, margin: 0 }}>
                                        {v.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── MISSION STRIP ── */}
                <div
                    ref={missionRef}
                    style={{
                        marginTop: "64px",
                        padding: "40px 44px",
                        background: "#fff",
                        border: "1px solid #f0e0e0",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "32px",
                        flexWrap: "wrap",
                        opacity: 0,
                    }}
                >
                    <div>
                        <p style={{ fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", color: "#e74c3c", marginBottom: "10px" }}>
                            Our Mission
                        </p>
                        <h3 style={{
                            fontFamily: "'Playfair Display', serif",
                            fontSize: "clamp(22px, 3vw, 34px)",
                            fontWeight: 900, color: "#111",
                            letterSpacing: "-1px", margin: "0 0 10px",
                        }}>
                            No patient should wait for blood.
                        </h3>
                        <p style={{ color: "#888", fontSize: "14px", lineHeight: 1.8, fontWeight: 300, maxWidth: "480px", margin: 0 }}>
                            India needs 15 million blood units annually. We collect only 13 million. Blood Bridge exists to close that gap — one donor, one tap, one life at a time.
                        </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", flexShrink: 0 }}>
                        <Link to="/Blooddonarform" style={{
                            background: "#e74c3c", color: "#fff",
                            border: "none", padding: "14px 36px",
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: "13px", fontWeight: 600,
                            letterSpacing: "1px", textTransform: "uppercase",
                            cursor: "pointer", borderRadius: "2px",
                            transition: "background 0.3s ease",
                        }}
                            onMouseEnter={e => e.currentTarget.style.background = "#c0392b"}
                            onMouseLeave={e => e.currentTarget.style.background = "#e74c3c"}
                        >
                            Join as Donor →
                        </Link>
                        <Link to="/Bloodrequest" style={{
                            background: "transparent", color: "#e74c3c",
                            border: "1px solid #e74c3c", padding: "14px 36px",
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: "13px", fontWeight: 500,
                            letterSpacing: "1px", textTransform: "uppercase",
                            cursor: "pointer", borderRadius: "2px",
                            transition: "all 0.3s ease",
                        }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#e74c3c"; e.currentTarget.style.color = "#fff"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#e74c3c"; }}
                        >
                            Request Blood
                        </Link>
                    </div>
                </div>

            </div>
        </section >
    );
};

export default About;