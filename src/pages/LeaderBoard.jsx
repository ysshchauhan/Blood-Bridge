import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLeaderboard } from "../api/api";

gsap.registerPlugin(ScrollTrigger);

const medalColors = {
    1: { bg: "#FFF3CD", color: "#B8860B", label: "🥇" },
    2: { bg: "#F0F0F0", color: "#888", label: "🥈" },
    3: { bg: "#FFE8D6", color: "#C1440E", label: "🥉" },
};

const initials = (name) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase();

const Leaderboard = () => {
    const sectionRef = useRef(null);
    const countRefs = useRef([]);
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const data = await getLeaderboard();
                const mapped = data.map((u, i) => ({
                    ...u,
                    rank: i + 1,
                    blood: u.bloodGroup,
                    city: u.pincode,
                    last: "Recently",
                    donations: u.count
                }));
                setUsers(mapped);
            } catch (err) {
                console.error("Failed to fetch leaderboard", err);
            }
        };
        fetchLeaderboard();
    }, []);

    useEffect(() => {
        const ctx = gsap.context(() => {

            gsap.fromTo(".lb-title",
                { y: 50, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 1, ease: "power4.out",
                    scrollTrigger: { trigger: ".lb-title", start: "top 85%", toggleActions: "restart none none reset" }
                }
            );

            gsap.fromTo(".lb-sub",
                { y: 30, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 0.8,
                    scrollTrigger: { trigger: ".lb-sub", start: "top 88%", toggleActions: "restart none none reset" }
                }
            );

            gsap.fromTo(".leader-card",
                { y: 60, opacity: 0 },
                {
                    y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: "power3.out",
                    scrollTrigger: { trigger: ".lb-list", start: "top 85%", toggleActions: "restart none none reset" },
                }
            );

            countRefs.current.forEach((el) => {
                if (!el) return;
                const target = parseInt(el.dataset.target);
                gsap.fromTo({ val: 0 }, { val: target }, {
                    duration: 2, ease: "power2.out",
                    onUpdate: function () {
                        el.textContent = Math.round(this.targets()[0].val);
                    },
                    scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "restart none none reset" },
                });
            });

            ScrollTrigger.refresh();
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={sectionRef}
            style={{ background: "#ffcccc", padding: "100px 24px", fontFamily: "'DM Sans', system-ui, sans-serif" }}
        >
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,900&family=DM+Sans:wght@300;400;500;600&display=swap');

                .leader-card {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 18px 24px;
                    background: #fff;
                    border: 1px solid #f0e0e0;
                    border-radius: 12px;
                    transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1),
                                box-shadow 0.3s ease,
                                border-color 0.3s ease;
                    position: relative;
                    overflow: hidden;
                }

                .leader-card::before {
                    content: '';
                    position: absolute;
                    left: 0; top: 0; bottom: 0;
                    width: 0;
                    background: #e74c3c;
                    transition: width 0.35s ease;
                    border-radius: 12px 0 0 12px;
                }

                .leader-card:hover::before { width: 4px; }

                .leader-card:hover {
                    transform: translateY(-4px) scale(1.01);
                    box-shadow: 0 12px 36px rgba(231,76,60,0.15), 0 4px 12px rgba(0,0,0,0.05);
                    border-color: rgba(231,76,60,0.3);
                }

                .leader-card:hover .donor-name { color: #e74c3c; }

                .rank-top { font-size: 20px; width: 36px; text-align: center; flex-shrink: 0; }
                .rank-num { font-size: 15px; font-weight: 600; color: #bbb; width: 36px; text-align: center; flex-shrink: 0; }

                .avatar {
                    width: 44px; height: 44px; border-radius: 50%;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 14px; font-weight: 700; flex-shrink: 0;
                    background: #ffe4e4; color: #e74c3c; border: 1.5px solid #fecaca;
                }

                .donor-name  { font-size: 15px; font-weight: 600; color: #111; margin: 0 0 3px; letter-spacing: -0.2px; transition: color 0.3s ease; }
                .donor-meta  { font-size: 12px; color: #aaa; margin: 0; }

                .blood-pill {
                    font-size: 10px; font-weight: 700;
                    background: #fff0f0; color: #e74c3c;
                    border: 1px solid #fecaca;
                    padding: 2px 8px; border-radius: 20px;
                    letter-spacing: 0.5px; margin-right: 4px;
                }

                .donation-num {
                    font-family: 'Playfair Display', serif;
                    font-size: 28px; font-weight: 900; color: #111;
                    line-height: 1; display: block;
                }
                .donation-label { font-size: 11px; color: #bbb; display: block; letter-spacing: 0.5px; }
            `}</style>

            <div style={{ maxWidth: "800px", margin: "0 auto" }}>

                {/* ── Header — same font pattern as Process / About ── */}
                <div style={{ textAlign: "center", marginBottom: "48px" }}>

                    <p style={{
                        fontSize: "11px", letterSpacing: "3px",
                        textTransform: "uppercase", color: "#e74c3c", marginBottom: "14px",
                    }}>
                        Top Donors
                    </p>

                    <h1
                        className="lb-title"
                        style={{
                            fontFamily: "'Playfair Display', serif",
                            fontSize: "clamp(40px, 6vw, 72px)",
                            fontWeight: 900,
                            color: "#111",
                            lineHeight: 1,
                            letterSpacing: "-2px",
                            margin: 0,
                            opacity: 0,
                        }}
                    >
                        City{" "}
                        <span style={{ color: "#163161", }}>Leaderboard</span>
                    </h1>

                    <p
                        className="lb-sub"
                        style={{
                            fontFamily: "'DM Sans', sans-serif",
                            color: "#888",
                            marginTop: "16px",
                            fontSize: "15px",
                            fontWeight: 300,
                            opacity: 0,
                        }}
                    >
                        Every donation counts. Top 10 heroes saving lives across India.
                    </p>

                </div>

                {/* ── All 10 cards ── */}
                <div className="lb-list" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {users.map((user, i) => (
                        <div key={user._id || i} className="leader-card">

                            {user.rank <= 3
                                ? <span className="rank-top">{medalColors[user.rank]?.label || user.rank}</span>
                                : <span className="rank-num">{user.rank}</span>
                            }

                            <div
                                className="avatar"
                                style={user.rank <= 3 ? {
                                    background: medalColors[user.rank].bg,
                                    color: medalColors[user.rank].color,
                                    borderColor: medalColors[user.rank].color + "44",
                                } : {}}
                            >
                                {initials(user.name)}
                            </div>

                            <div style={{ flex: 1, marginLeft: "14px" }}>
                                <p className="donor-name">{user.name}</p>
                                <p className="donor-meta">
                                    <span className="blood-pill">{user.blood}</span>
                                    {user.city} · Last donated {user.last}
                                </p>
                            </div>

                            <div style={{ textAlign: "right", flexShrink: 0 }}>
                                <span
                                    className="donation-num"
                                    ref={el => countRefs.current[i] = el}
                                    data-target={user.donations}
                                >
                                    {user.donations}
                                </span>
                                <span className="donation-label">donations</span>
                            </div>

                        </div>
                    ))}
                </div>

                <p style={{ textAlign: "center", color: "#ccc", fontSize: "12px", marginTop: "32px", letterSpacing: "0.5px" }}>
                    Updated daily · Based on verified donations · All India
                </p>

            </div>
        </div>
    );
};

export default Leaderboard;