import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getDonorStats, getReceiverStats, getAllRequests, acceptRequest, getDonorsByArea } from "../api/api";

const BLOOD_GROUPS = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/* ── Utility ──────────────────────────────────────────────────── */
const timeAgo = (date) => {
    const secs = Math.floor((Date.now() - new Date(date)) / 1000);
    if (secs < 60) return "just now";
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
    return `${Math.floor(secs / 86400)}d ago`;
};

const URGENCY_COLOR = {
    Critical: { bg: "#fff1f2", text: "#e11d48", border: "#fecdd3" },
    Urgent: { bg: "#fff7ed", text: "#ea580c", border: "#fed7aa" },
    Moderate: { bg: "#fefce8", text: "#ca8a04", border: "#fef08a" },
    Planned: { bg: "#f0fdf4", text: "#16a34a", border: "#bbf7d0" },
};

/* ── Contact Modal ────────────────────────────────────────────── */
const ContactModal = ({ req, onClose, donorId, onAccept }) => {
    const [accepting, setAccepting] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const [err, setErr] = useState("");

    const u = URGENCY_COLOR[req.urgency] || URGENCY_COLOR.Moderate;

    const handleAccept = async () => {
        if (!donorId) return;
        setAccepting(true);
        setErr("");
        try {
            await acceptRequest(req._id, donorId);
            setAccepted(true);
            if (onAccept) onAccept(req._id);
        } catch (e) {
            setErr(e.message);
        } finally {
            setAccepting(false);
        }
    };

    return (
        <div style={modal.overlay} onClick={onClose}>
            <div style={modal.box} onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div style={modal.header}>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                        <div style={{ ...modal.avatar, background: "#dc2626" }}>
                            <span style={modal.avatarTxt}>{req.bloodGroup}</span>
                        </div>
                        <div>
                            <h3 style={modal.name}>{req.patientName}</h3>
                            <p style={modal.sub}>Reach out to help with this blood request</p>
                        </div>
                    </div>
                    <button style={modal.close} onClick={onClose}>✕</button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
                    <span style={{ ...modal.urgBadge, background: u.bg, color: u.text, border: `1px solid ${u.border}` }}>
                        ⚠ {req.urgency}
                    </span>
                    <span style={{ ...modal.urgBadge, background: req.status === "accepted" ? "#f0fdf4" : "#fff1f2", color: req.status === "accepted" ? "#16a34a" : "#e11d48", border: `1px solid ${req.status === "accepted" ? "#bbf7d0" : "#fecdd3"}` }}>
                        {req.status === "accepted" ? "✓ Accepted" : "⏳ Pending"}
                    </span>
                </div>

                {/* Contact info */}
                <div style={modal.section}>
                    <Row icon="👤" label="Contact Person" value={req.contactPhone ? `${req.patientName}` : "—"} />
                    <Row icon="📞" label="Phone Number" value={`+91 ${req.contactPhone}`} copyable />
                    {req.contactEmail && <Row icon="✉" label="Email" value={req.contactEmail} />}
                </div>

                <div style={modal.section}>
                    <Row icon="🏥" label="Hospital" value={req.hospitalName} />
                    <Row icon="📍" label="Location" value={`${req.city}, ${req.pincode}`} />
                    <Row icon="🩸" label="Blood Group" value={req.bloodGroup} />
                    <Row icon="📅" label="Posted" value={timeAgo(req.createdAt)} />
                </div>

                {/* Accepted Donor Info (for receiver view) */}
                {req.status === "accepted" && req.acceptedBy && (
                    <div style={{ ...modal.section, background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                        <p style={{ fontSize: "12px", fontWeight: "700", color: "#16a34a", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>✓ Donor Who Accepted</p>
                        <Row icon="🙍" label="Donor Name" value={req.acceptedBy.name} />
                        <Row icon="📞" label="Donor Phone" value={`+91 ${req.acceptedBy.phone}`} copyable />
                        <Row icon="🩸" label="Blood Group" value={req.acceptedBy.bloodGroup} />
                        <Row icon="📍" label="Donor Area" value={req.acceptedBy.pincode} />
                    </div>
                )}

                {err && <p style={{ color: "#e11d48", fontSize: "13px", marginTop: "8px" }}>⚠ {err}</p>}
                {accepted && <p style={{ color: "#16a34a", fontSize: "13px", marginTop: "8px" }}>✓ You have accepted this request! The receiver has been notified via SMS.</p>}

                {/* Action Buttons */}
                <div style={modal.actions}>
                    <a href={`tel:+91${req.contactPhone}`} style={{ ...modal.callBtn, gridColumn: "1 / -1" }}>📞 Call Now</a>
                </div>

                {/* Donor: Accept Button */}
                {donorId && req.status !== "accepted" && !accepted && (
                    <button
                        style={{ ...modal.acceptBtn, opacity: accepting ? 0.7 : 1 }}
                        onClick={handleAccept}
                        disabled={accepting}
                    >
                        {accepting ? "⏳ Accepting..." : "🩸 Accept & Donate"}
                    </button>
                )}
            </div>
        </div>
    );
};

const Row = ({ icon, label, value, copyable }) => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "10px 0", borderBottom: "1px solid #f3f4f6" }}>
        <span style={{ fontSize: "16px", flexShrink: 0 }}>{icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: "11px", color: "#9ca3af", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
            <p style={{ fontSize: "14px", color: "#111827", fontWeight: "600", margin: 0 }}>{value}</p>
        </div>
        {copyable && (
            <button
                style={{ background: "none", border: "1px solid #e5e7eb", borderRadius: "6px", padding: "4px 8px", fontSize: "11px", cursor: "pointer", color: "#6b7280" }}
                onClick={() => navigator.clipboard.writeText(value)}
            >Copy</button>
        )}
    </div>
);

/* ── Request Card (BloodLink style) ──────────────────────────── */
const RequestCard = ({ req, onContact, showAcceptBtn, hideContact }) => {
    const u = URGENCY_COLOR[req.urgency] || URGENCY_COLOR.Moderate;
    const isAccepted = req.status === "accepted";

    return (
        <div style={card.wrap}>
            <div style={card.top}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
                    <div style={{ ...card.avatar, background: isAccepted ? "#16a34a" : "#dc2626" }}>
                        <span style={card.avatarTxt}>{req.bloodGroup}</span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <h3 style={card.name}>{req.patientName}</h3>
                        <p style={card.unit}>1 unit needed</p>
                    </div>
                </div>
                <div style={{ display: "flex", gap: "6px", flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end" }}>
                    <span style={{ ...card.badge, background: u.bg, color: u.text, border: `1px solid ${u.border}` }}>
                        ⚠ {req.urgency}
                    </span>
                    <span style={{ ...card.badge, background: isAccepted ? "#f0fdf4" : "#fff1f2", color: isAccepted ? "#16a34a" : "#e11d48", border: `1px solid ${isAccepted ? "#bbf7d0" : "#fecdd3"}` }}>
                        {isAccepted ? "✓ Accepted" : "⏳ Pending"}
                    </span>
                </div>
            </div>

            <div style={card.info}>
                <p style={card.infoRow}><span style={card.icon}>🏥</span> {req.hospitalName}</p>
                <p style={card.infoRow}><span style={card.icon}>📍</span> {req.city}, {req.pincode}</p>
                <p style={card.infoRow}><span style={card.icon}>🩸</span> Blood Group: <strong>{req.bloodGroup}</strong></p>
                <p style={card.infoRow}><span style={card.icon}>⏱</span> Posted {timeAgo(req.createdAt)}</p>
                {req.contactPhone && <p style={card.infoRow}><span style={card.icon}>📞</span> +91 {req.contactPhone}</p>}
                {isAccepted && req.acceptedBy && (
                    <p style={{ ...card.infoRow, color: "#16a34a" }}>
                        <span style={card.icon}>✓</span> Accepted by <strong>{req.acceptedBy.name}</strong> (+91 {req.acceptedBy.phone})
                    </p>
                )}
            </div>

            <div style={card.actions}>
                {!hideContact && (
                    <button style={card.contactBtn} onClick={() => onContact(req)}>
                        📞 Contact
                    </button>
                )}
                {showAcceptBtn && !isAccepted && (
                    <button style={{ ...card.acceptBtn, flex: hideContact ? "1 1 100%" : 1 }} onClick={() => onContact(req)}>
                        🩸 Donate
                    </button>
                )}
            </div>
        </div>
    );
};

/* ── Stat Card ────────────────────────────────────────────────── */
const StatCard = ({ icon, label, value, color, bg }) => (
    <div style={{ background: bg, borderRadius: "16px", padding: "22px", display: "flex", alignItems: "center", gap: "16px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: `1px solid ${color}22` }}>
        <div style={{ background: color, width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>{icon}</div>
        <div>
            <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 4px" }}>{label}</p>
            <h3 style={{ fontSize: "28px", fontWeight: "800", color, margin: 0 }}>{value}</h3>
        </div>
    </div>
);

/* ── Main Dashboard ───────────────────────────────────────────── */
const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    // Donor state
    const [donorData, setDonorData] = useState(null);
    const [allRequests, setAllRequests] = useState([]);
    const [filteredRequests, setFilteredRequests] = useState([]);
    const [bgFilter, setBgFilter] = useState("");
    const [cityFilter, setCityFilter] = useState("");
    const [pincodeFilter, setPincodeFilter] = useState("");
    const [liveSearch, setLiveSearch] = useState("");
    const [donorLoading, setDonorLoading] = useState(false);
    const [requestsLoading, setRequestsLoading] = useState(false);

    // Receiver state
    const [receiverData, setReceiverData] = useState(null);
    const [receiverLoading, setReceiverLoading] = useState(false);
    // Receiver donor search
    const [searchPincode, setSearchPincode] = useState("");
    const [searchBg, setSearchBg] = useState("");
    const [donorResults, setDonorResults] = useState([]);
    const [donorSearchLoading, setDonorSearchLoading] = useState(false);
    const [donorSearchDone, setDonorSearchDone] = useState(false);
    // Notification tracking
    const seenStatuses = useRef({});
    const pollRef = useRef(null);

    // Modal
    const [selectedReq, setSelectedReq] = useState(null);

    useEffect(() => {
        const stored = localStorage.getItem("bb_user");
        if (!stored) { navigate("/login"); return; }
        const u = JSON.parse(stored);
        setUser(u);
        if (u.role === "donor") { loadDonorStats(u.phone); loadAllRequests(); }
        if (u.role === "receiver") {
            // Request browser notification permission
            if ("Notification" in window && Notification.permission === "default") {
                Notification.requestPermission();
            }
            loadReceiverStats(u.phone);
            // Start polling every 30s to detect accepted requests
            pollRef.current = setInterval(() => pollReceiverStatus(u.phone), 30000);
        }
        return () => { if (pollRef.current) clearInterval(pollRef.current); };
    }, []);

    const loadDonorStats = async (phone) => {
        setDonorLoading(true);
        try { const d = await getDonorStats(phone); setDonorData(d); }
        catch (e) { console.error(e); }
        finally { setDonorLoading(false); }
    };

    const loadAllRequests = async (bg = "", city = "", pincode = "") => {
        setRequestsLoading(true);
        try {
            const d = await getAllRequests(bg, city, pincode);
            setAllRequests(d.requests);
            setFilteredRequests(d.requests);
        } catch (e) { console.error(e); }
        finally { setRequestsLoading(false); }
    };

    const loadReceiverStats = async (phone) => {
        setReceiverLoading(true);
        try {
            const d = await getReceiverStats(phone);
            setReceiverData(d);
            // Seed initial seen statuses (no notifications on first load)
            if (Object.keys(seenStatuses.current).length === 0) {
                d.history.forEach(r => { seenStatuses.current[r._id] = r.status; });
            }
        }
        catch (e) { console.error(e); }
        finally { setReceiverLoading(false); }
    };

    // Silent poll — fires browser notification if any request newly accepted
    const pollReceiverStatus = async (phone) => {
        try {
            const d = await getReceiverStats(phone);
            d.history.forEach(r => {
                const prev = seenStatuses.current[r._id];
                if (prev === "pending" && r.status === "accepted") {
                    const donorName = r.acceptedBy?.name || "A donor";
                    const donorPhone = r.acceptedBy?.phone || "";
                    if ("Notification" in window && Notification.permission === "granted") {
                        new Notification("🩸 Blood Bridge — Donor Found!", {
                            body: `${donorName} has accepted your request for ${r.patientName}. Contact: +91 ${donorPhone}`,
                            // icon: "/favicon.ico",
                            tag: r._id,
                        });
                    }
                }
                seenStatuses.current[r._id] = r.status;
            });
            setReceiverData(d);
        } catch (e) { /* silent */ }
    };

    const handleDonorSearch = async (e) => {
        e.preventDefault();
        if (!searchPincode) return;
        setDonorSearchLoading(true);
        setDonorSearchDone(false);
        try {
            const d = await getDonorsByArea(searchPincode, searchBg);
            setDonorResults(d.donors);
            setDonorSearchDone(true);
        } catch (e) { console.error(e); setDonorResults([]); setDonorSearchDone(true); }
        finally { setDonorSearchLoading(false); }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setLiveSearch("");
        loadAllRequests(bgFilter, cityFilter, pincodeFilter);
    };

    const handleLiveSearch = (val) => {
        setLiveSearch(val);
        const q = val.toLowerCase();
        setFilteredRequests(
            !q ? allRequests
                : allRequests.filter(r =>
                    (r.patientName || "").toLowerCase().includes(q) ||
                    (r.hospitalName || "").toLowerCase().includes(q) ||
                    (r.city || "").toLowerCase().includes(q) ||
                    (r.bloodGroup || "").toLowerCase().includes(q) ||
                    (r.pincode || "").includes(q)
                )
        );
    };

    const handleAccepted = useCallback((reqId) => {
        setAllRequests(prev => prev.map(r => r._id === reqId ? { ...r, status: "accepted", acceptedBy: user } : r));
        setFilteredRequests(prev => prev.map(r => r._id === reqId ? { ...r, status: "accepted", acceptedBy: user } : r));
        setSelectedReq(prev => prev?._id === reqId ? { ...prev, status: "accepted", acceptedBy: user } : prev);
        // Refresh donor stats
        if (user?.phone) loadDonorStats(user.phone);
    }, [user]);

    const handleLogout = () => { localStorage.removeItem("bb_user"); navigate("/login"); };

    if (!user) return null;

    return (
        <div style={{ ...p.root, backgroundColor: "#ffcccc" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
                * { box-sizing: border-box; }
                @keyframes spin { to { transform: rotate(360deg); } }
                .spin { width: 32px; height: 32px; border: 3px solid #f3f4f6; border-top: 3px solid #dc2626; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 40px auto; }
                .req-card:hover { box-shadow: 0 6px 24px rgba(0,0,0,0.1); transform: translateY(-2px); }
                input:focus, select:focus { outline: 2px solid #dc2626; outline-offset: 1px; border-color: #dc2626 !important; }
            `}</style>

            <div style={p.container}  >
                {/* ── HEADER ── */}
                <div style={p.header}>
                    <div>
                        <h1 style={p.greeting}>
                            {user.role === "donor" ? "🩸" : "🏥"}{" "}
                            {user.role === "donor"
                                ? (donorData?.donor?.name || user.name || "My Dashboard")
                                : (user.name || "My Dashboard")
                            }
                        </h1>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginTop: "6px" }}>
                            <span style={{ ...p.badge, background: user.role === "donor" ? "#dc2626" : "#2563eb" }}>
                                {user.role === "donor" ? "Blood Donor" : "Patient / Receiver"}
                            </span>
                            {(donorData?.donor?.bloodGroup || user.bloodGroup) && (
                                <span style={p.bgBadge}>{donorData?.donor?.bloodGroup || user.bloodGroup}</span>
                            )}
                            <span style={p.phoneTag}>📱 +91 {user.phone}</span>
                            {user.role === "donor" && donorData?.donor?.pincode && (
                                <span style={{ ...p.bgBadge, background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe" }}>📍 {donorData.donor.pincode}</span>
                            )}
                        </div>
                    </div>
                    <button style={p.logoutBtn} onClick={handleLogout}>Logout</button>
                </div>

                {/* ══════════════ DONOR DASHBOARD ══════════════ */}
                {user.role === "donor" && (
                    <>
                        {/* Donor Stats */}
                        {donorLoading ? <div className="spin" /> : donorData && (
                            <div style={p.statsGrid}>
                                <StatCard icon="🩸" label="Total Donations" value={donorData.stats.donationsCount} color="#dc2626" bg="#fff1f2" />
                                <StatCard icon="❤️" label="Lives Impacted" value={donorData.stats.donationsCount * 3} color="#be185d" bg="#fdf2f8" />
                                <StatCard icon="🏷" label="Blood Group" value={donorData.donor.bloodGroup} color="#7c3aed" bg="#f5f3ff" />
                                <StatCard icon="📍" label="Area Pincode" value={donorData.donor.pincode || "—"} color="#0369a1" bg="#f0f9ff" />
                            </div>
                        )}

                        {/* Donor Donation History */}
                        {donorData?.donations?.length > 0 && (
                            <>
                                <SectionHead title="My Donation History" sub={`${donorData.donations.length} donation(s) completed`} />
                                <div style={p.table}>
                                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                        <thead>
                                            <tr style={{ background: "#fafafa" }}>
                                                {["Patient", "Blood Group", "Hospital", "City", "Urgency", "Date"].map(h => (
                                                    <th key={h} style={p.th}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {donorData.donations.map(d => (
                                                <tr key={d._id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                                                    <td style={p.td}>{d.patientName}</td>
                                                    <td style={p.td}><span style={p.bloodChip}>{d.bloodGroup}</span></td>
                                                    <td style={p.td}>{d.hospitalName}</td>
                                                    <td style={p.td}>{d.city}</td>
                                                    <td style={p.td}><UrgencyBadge u={d.urgency} /></td>
                                                    <td style={p.td}>{new Date(d.updatedAt).toLocaleDateString("en-IN")}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        {/* ── Open Requests ── */}
                        <SectionHead
                            title="Open Requests"
                            sub="All blood requests from receivers — search or filter by blood group, city, pincode"
                        />

                        {/* Live Search Bar */}
                        <div style={p.searchWrap}>
                            <span style={p.searchIcon}>🔍</span>
                            <input
                                style={p.searchInput}
                                placeholder="Search by patient name, hospital, city, blood group or pincode…"
                                value={liveSearch}
                                onChange={e => handleLiveSearch(e.target.value)}
                            />
                            {liveSearch && (
                                <button style={p.searchClear} onClick={() => handleLiveSearch("")}>✕</button>
                            )}
                        </div>

                        {/* Filter Bar */}
                        <form onSubmit={handleSearch} style={p.filterBar}>
                            <div style={p.filterField}>
                                <label style={p.filterLabel}>🩸 Blood Group</label>
                                <select style={p.filterInput} value={bgFilter} onChange={e => setBgFilter(e.target.value)}>
                                    {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg || "All Types"}</option>)}
                                </select>
                            </div>
                            <div style={p.filterField}>
                                <label style={p.filterLabel}>🏙 City</label>
                                <input
                                    style={p.filterInput}
                                    placeholder="Search city..."
                                    value={cityFilter}
                                    onChange={e => setCityFilter(e.target.value)}
                                />
                            </div>
                            <div style={p.filterField}>
                                <label style={p.filterLabel}>📍 Pincode Area</label>
                                <input
                                    style={p.filterInput}
                                    placeholder="e.g. 110001"
                                    value={pincodeFilter}
                                    maxLength={6}
                                    inputMode="numeric"
                                    onChange={e => setPincodeFilter(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                />
                            </div>
                            <button type="submit" style={p.searchBtn}>🔍 Search</button>
                            <button type="button" style={p.clearBtn} onClick={() => {
                                setBgFilter(""); setCityFilter(""); setPincodeFilter(""); loadAllRequests();
                            }}>Clear</button>
                        </form>

                        {requestsLoading ? <div className="spin" /> : (
                            filteredRequests.filter(r => r.status === "pending").length > 0 ? (
                                <>
                                    <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "16px" }}>
                                        Found <strong style={{ color: "#111827" }}>{filteredRequests.filter(r => r.status === "pending").length}</strong> open request(s) needing a donor
                                    </p>
                                    <div style={p.grid}>
                                        {filteredRequests.filter(r => r.status === "pending").map(req => (
                                            <RequestCard
                                                key={req._id}
                                                req={req}
                                                onContact={setSelectedReq}
                                                showAcceptBtn={!!user._id}
                                            />
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div style={p.empty}>No blood requests found. Try different filters.</div>
                            )
                        )}
                    </>
                )}

                {/* ══════════════ RECEIVER DASHBOARD ══════════════ */}
                {user.role === "receiver" && (
                    <>
                        {receiverLoading ? <div className="spin" /> : receiverData && (
                            <>
                                {/* Stats */}
                                <div style={p.statsGrid}>
                                    <StatCard icon="📋" label="Total Requests" value={receiverData.stats.requestsMade} color="#2563eb" bg="#eff6ff" />
                                    <StatCard icon="⏳" label="Pending" value={receiverData.stats.pendingRequests} color="#d97706" bg="#fffbeb" />
                                    <StatCard icon="✅" label="Accepted" value={receiverData.stats.acceptedRequests} color="#16a34a" bg="#f0fdf4" />
                                </div>

                                {/* My Requests */}
                                <SectionHead title="My Blood Requests" sub="Full history of requests made by you" />

                                {receiverData.history.length > 0 ? (
                                    <div style={p.table}>
                                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                            <thead>
                                                <tr style={{ background: "#fafafa" }}>
                                                    {["Patient", "Blood Group", "Hospital", "City", "Urgency", "Date"].map(h => (
                                                        <th key={h} style={p.th}>{h}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {receiverData.history.map(r => (
                                                    <tr key={r._id} style={{ borderBottom: "1px solid #f3f4f6", cursor: "pointer" }} onClick={() => setSelectedReq(r)}>
                                                        <td style={p.td}><strong>{r.patientName}</strong></td>
                                                        <td style={p.td}><span style={p.bloodChip}>{r.bloodGroup}</span></td>
                                                        <td style={p.td}>{r.hospitalName}</td>
                                                        <td style={p.td}>{r.city}</td>
                                                        <td style={p.td}><UrgencyBadge u={r.urgency} /></td>
                                                        <td style={p.td}>{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div style={p.empty}>No blood requests found for your phone number.</div>
                                )}

                                {/* ── Find Donors Near You ── */}
                                <SectionHead title="Find Donors Near You" sub="Search by pincode & blood group — contact donors directly" />
                                <form onSubmit={handleDonorSearch} style={p.filterBar}>
                                    <div style={p.filterField}>
                                        <label style={p.filterLabel}>📍 Pincode</label>
                                        <input style={p.filterInput} placeholder="Enter 6-digit pincode" value={searchPincode}
                                            maxLength={6} inputMode="numeric"
                                            onChange={e => setSearchPincode(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                                    </div>
                                    <div style={p.filterField}>
                                        <label style={p.filterLabel}>🩸 Blood Group</label>
                                        <select style={p.filterInput} value={searchBg} onChange={e => setSearchBg(e.target.value)}>
                                            {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg || "Any Blood Group"}</option>)}
                                        </select>
                                    </div>
                                    <button type="submit" style={p.searchBtn} disabled={!searchPincode}>🔍 Search</button>
                                    <button type="button" style={p.clearBtn} onClick={() => { setSearchPincode(""); setSearchBg(""); setDonorResults([]); setDonorSearchDone(false); }}>Clear</button>
                                </form>

                                {donorSearchLoading && <div className="spin" />}
                                {donorSearchDone && !donorSearchLoading && (
                                    donorResults.length > 0 ? (
                                        <>
                                            <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "16px" }}>
                                                Found <strong style={{ color: "#111827" }}>{donorResults.length}</strong> donor(s) in pincode <strong style={{ color: "#dc2626" }}>{searchPincode}</strong>
                                            </p>
                                            <div style={p.grid}>
                                                {donorResults.map(d => (
                                                    <div key={d._id} style={dc.wrap}>
                                                        <div style={dc.top}>
                                                            <div style={{ ...dc.avatar, background: "#dc2626" }}>
                                                                <span style={dc.avatarTxt}>{d.bloodGroup}</span>
                                                            </div>
                                                            <div style={{ flex: 1 }}>
                                                                <h3 style={dc.name}>{d.name}</h3>
                                                                <p style={dc.sub}>Blood Donor</p>
                                                            </div>
                                                            <span style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "700" }}>{d.bloodGroup}</span>
                                                        </div>
                                                        <div style={dc.info}>
                                                            <p style={dc.row}><span>📍</span> Pincode: <strong>{d.pincode}</strong></p>
                                                            <p style={dc.row}><span>📞</span> +91 {d.phone}</p>
                                                        </div>
                                                        <div style={{ display: "flex", gap: "10px" }}>
                                                            <a href={`tel:+91${d.phone}`} style={dc.callBtn}>📞 Call Donor</a>
                                                            <button style={dc.copyBtn} onClick={() => navigator.clipboard.writeText(d.phone)}>Copy No.</button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <div style={p.empty}>No donors found in pincode <strong>{searchPincode}</strong>. Try a nearby pincode.</div>
                                    )
                                )}

                                {/* Request Cards */}
                                <SectionHead title="Request Cards" sub="Your submitted blood requests" />
                                <div style={p.grid}>
                                    {receiverData.history.map(req => (
                                        <RequestCard
                                            key={req._id}
                                            req={req}
                                            onContact={setSelectedReq}
                                            showAcceptBtn={false}
                                            hideContact={true}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>

            {/* Modal */}
            {selectedReq && (
                <ContactModal
                    req={selectedReq}
                    onClose={() => setSelectedReq(null)}
                    donorId={user.role === "donor" ? user._id : null}
                    onAccept={handleAccepted}
                />
            )}
        </div>
    );
};

/* ── Small helpers ── */
const SectionHead = ({ title, sub }) => (
    <div style={{ marginTop: "36px", marginBottom: "20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#111827", margin: 0 }}>{title}</h2>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ height: "3px", width: "40px", background: "#dc2626", borderRadius: "2px" }} />
            {sub && <p style={{ fontSize: "13px", color: "#6b7280", margin: 0 }}>{sub}</p>}
        </div>
    </div>
);

const UrgencyBadge = ({ u }) => {
    const col = URGENCY_COLOR[u] || URGENCY_COLOR.Moderate;
    return <span style={{ background: col.bg, color: col.text, border: `1px solid ${col.border}`, padding: "2px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "600" }}>{u}</span>;
};

const StatusBadge = ({ s }) => {
    const accepted = s === "accepted";
    return <span style={{ background: accepted ? "#f0fdf4" : "#fff1f2", color: accepted ? "#16a34a" : "#e11d48", border: `1px solid ${accepted ? "#bbf7d0" : "#fecdd3"}`, padding: "2px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "700" }}>{accepted ? "✓ Accepted" : "⏳ Pending"}</span>;
};

/* ── Styles ─────────────────────────────────────────────────────── */
const p = {
    root: { minHeight: "100vh", background: "#f7f5f2", paddingTop: "88px", paddingBottom: "60px", fontFamily: "'Inter', 'Segoe UI', sans-serif" },
    container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px" },

    header: { background: "#fff", borderRadius: "20px", padding: "28px 32px", marginBottom: "28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", borderLeft: "5px solid #dc2626" },
    greeting: { fontSize: "24px", fontWeight: "800", color: "#111827", margin: 0 },
    badge: { padding: "4px 14px", borderRadius: "999px", fontSize: "12px", fontWeight: "700", color: "#fff" },
    bgBadge: { background: "#fef2f2", color: "#dc2626", padding: "4px 14px", borderRadius: "999px", fontSize: "12px", fontWeight: "700", border: "1px solid #fecaca" },
    phoneTag: { color: "#6b7280", fontSize: "13px" },
    logoutBtn: { background: "transparent", border: "2px solid #e5e7eb", color: "#374151", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },

    statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "12px" },

    filterBar: { background: "#fff", borderRadius: "14px", padding: "20px 24px", display: "flex", alignItems: "flex-end", gap: "14px", flexWrap: "wrap", marginBottom: "20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },
    filterField: { display: "flex", flexDirection: "column", gap: "6px", flex: "1", minWidth: "140px" },
    filterLabel: { fontSize: "12px", fontWeight: "600", color: "#374151" },
    filterInput: { padding: "10px 12px", border: "2px solid #e5e7eb", borderRadius: "10px", fontSize: "14px", color: "#111827", background: "#f9fafb" },
    searchBtn: { background: "#dc2626", color: "#fff", border: "none", borderRadius: "10px", padding: "11px 24px", fontWeight: "700", fontSize: "14px", cursor: "pointer", alignSelf: "flex-end" },
    clearBtn: { background: "#fff", color: "#6b7280", border: "2px solid #e5e7eb", borderRadius: "10px", padding: "11px 20px", fontWeight: "600", fontSize: "14px", cursor: "pointer", alignSelf: "flex-end" },

    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px", marginBottom: "32px" },
    empty: { background: "#fff", borderRadius: "14px", padding: "48px", textAlign: "center", color: "#9ca3af", fontSize: "15px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },

    searchWrap: { display: "flex", alignItems: "center", gap: "10px", background: "#fff", border: "2px solid #e5e7eb", borderRadius: "14px", padding: "4px 16px", marginBottom: "14px", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", transition: "border-color 0.2s" },
    searchIcon: { fontSize: "18px", flexShrink: 0, color: "#9ca3af" },
    searchInput: { flex: 1, border: "none", outline: "none", fontSize: "15px", color: "#111827", background: "transparent", padding: "10px 0", fontFamily: "'Inter','Segoe UI',sans-serif" },
    searchClear: { background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "16px", fontWeight: "700", padding: "4px 6px", borderRadius: "6px" },

    table: { background: "#fff", borderRadius: "16px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "auto", marginBottom: "32px" },
    th: { padding: "12px 16px", fontSize: "11px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "left", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" },
    td: { padding: "14px 16px", fontSize: "13px", color: "#374151", verticalAlign: "middle" },
    bloodChip: { background: "#fef2f2", color: "#dc2626", padding: "2px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "700" },
};

const card = {
    wrap: { background: "#fff", borderRadius: "16px", padding: "20px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", transition: "box-shadow 0.2s, transform 0.2s", cursor: "default" },
    top: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "16px" },
    avatar: { width: "48px", height: "48px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
    avatarTxt: { color: "#fff", fontWeight: "800", fontSize: "13px" },
    name: { fontSize: "16px", fontWeight: "700", color: "#111827", margin: "0 0 2px" },
    unit: { fontSize: "12px", color: "#9ca3af", margin: 0 },
    badge: { padding: "4px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "700" },
    info: { display: "flex", flexDirection: "column", gap: "6px", marginBottom: "16px", padding: "14px", background: "#f9fafb", borderRadius: "12px" },
    infoRow: { fontSize: "13px", color: "#374151", margin: 0, display: "flex", alignItems: "center", gap: "8px" },
    icon: { fontSize: "15px" },
    actions: { display: "flex", gap: "10px" },
    contactBtn: { flex: 1, background: "#dc2626", color: "#fff", border: "none", borderRadius: "10px", padding: "10px 0", fontWeight: "700", fontSize: "14px", cursor: "pointer" },
    acceptBtn: { flex: 1, background: "#f9fafb", color: "#374151", border: "2px solid #e5e7eb", borderRadius: "10px", padding: "10px 0", fontWeight: "700", fontSize: "14px", cursor: "pointer" },
};

const modal = {
    overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", zIndex: 1000 },
    box: { background: "#fff", borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "520px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(0,0,0,0.3)" },
    header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" },
    avatar: { width: "52px", height: "52px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" },
    avatarTxt: { color: "#fff", fontWeight: "800", fontSize: "14px" },
    name: { fontSize: "20px", fontWeight: "800", color: "#111827", margin: "0 0 2px" },
    sub: { fontSize: "13px", color: "#6b7280", margin: 0 },
    close: { background: "none", border: "1.5px solid #e5e7eb", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", color: "#6b7280", fontSize: "14px", fontWeight: "700", flexShrink: 0 },
    urgBadge: { display: "inline-block", padding: "4px 12px", borderRadius: "999px", fontSize: "12px", fontWeight: "700" },
    section: { background: "#f9fafb", borderRadius: "12px", padding: "4px 16px", marginBottom: "12px", border: "1px solid #f3f4f6" },
    actions: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "20px" },
    callBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: "#dc2626", color: "#fff", textDecoration: "none", padding: "13px 0", borderRadius: "12px", fontWeight: "700", fontSize: "15px" },
    emailBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: "#f9fafb", color: "#374151", textDecoration: "none", padding: "13px 0", borderRadius: "12px", fontWeight: "700", fontSize: "15px", border: "2px solid #e5e7eb" },
    acceptBtn: { width: "100%", background: "linear-gradient(135deg,#16a34a,#15803d)", color: "#fff", border: "none", borderRadius: "12px", padding: "15px", fontWeight: "800", fontSize: "16px", cursor: "pointer", marginTop: "12px" },
};

const dc = {
    wrap: { background: "#fff", borderRadius: "16px", padding: "20px", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "14px" },
    top: { display: "flex", alignItems: "center", gap: "14px" },
    avatar: { width: "50px", height: "50px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
    avatarTxt: { color: "#fff", fontWeight: "800", fontSize: "14px" },
    name: { fontSize: "16px", fontWeight: "700", color: "#111827", margin: "0 0 2px" },
    sub: { fontSize: "12px", color: "#9ca3af", margin: 0 },
    info: { background: "#f9fafb", borderRadius: "12px", padding: "12px 16px", display: "flex", flexDirection: "column", gap: "8px" },
    row: { fontSize: "13px", color: "#374151", margin: 0, display: "flex", alignItems: "center", gap: "8px" },
    callBtn: { flex: 1, background: "#dc2626", color: "#fff", textDecoration: "none", border: "none", borderRadius: "10px", padding: "11px 0", fontWeight: "700", fontSize: "14px", cursor: "pointer", textAlign: "center" },
    copyBtn: { background: "#f9fafb", color: "#374151", border: "2px solid #e5e7eb", borderRadius: "10px", padding: "11px 16px", fontWeight: "600", fontSize: "13px", cursor: "pointer" },
};

export default Dashboard;
