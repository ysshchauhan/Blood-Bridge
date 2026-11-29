import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { acceptRequest } from "../../api/api";

const AcceptRequest = () => {
    const { requestId, donorId } = useParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState("pending"); // pending, loading, success, error, denied
    const [errorMsg, setErrorMsg] = useState("");
    const [donorPhone, setDonorPhone] = useState("");

    const handleAccept = async () => {
        setStatus("loading");
        try {
            const res = await acceptRequest({ requestId, donorId });
            if (res.error) {
                setErrorMsg(res.error);
                setStatus("error");
            } else {
                setDonorPhone(res.donorPhone);
                setStatus("success");
            }
        } catch (err) {
            setErrorMsg(err.message || "An error occurred");
            setStatus("error");
        }
    };

    const handleDeny = () => {
        setStatus("denied");
    };

    return (
        <div style={{ background: "#ffcccc", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "'DM Sans', sans-serif" }}>
            <div style={{ background: "#fff", maxWidth: "480px", width: "100%", borderRadius: "12px", border: "1px solid #f0e0e0", padding: "40px 30px", textAlign: "center", boxShadow: "0 10px 40px rgba(231,76,60,0.05)" }}>

                <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", fontWeight: 900, color: "#111", margin: "0 0 8px", letterSpacing: "-1px" }}>
                    Blood <span style={{ color: "#e74c3c" }}>Request.</span>
                </h1>

                {status === "pending" && (
                    <>
                        <p style={{ color: "#666", fontSize: "15px", lineHeight: 1.6, margin: "0 0 32px" }}>
                            An urgent blood request has been made in your area. Can you step up to donate and save a life today?
                        </p>

                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            <button
                                onClick={handleAccept}
                                style={{ background: "#e74c3c", color: "#fff", border: "none", padding: "16px", borderRadius: "8px", fontSize: "15px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", cursor: "pointer", transition: "all 0.2s" }}
                                onMouseOver={e => e.currentTarget.style.transform = "translateY(-2px)"}
                                onMouseOut={e => e.currentTarget.style.transform = "none"}
                            >
                                Yes, I can Donate!
                            </button>
                            <button
                                onClick={handleDeny}
                                style={{ background: "transparent", color: "#888", border: "1px solid #e5e5e5", padding: "16px", borderRadius: "8px", fontSize: "15px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
                                onMouseOver={e => { e.currentTarget.style.borderColor = "#ccc"; e.currentTarget.style.color = "#555"; }}
                                onMouseOut={e => { e.currentTarget.style.borderColor = "#e5e5e5"; e.currentTarget.style.color = "#888"; }}
                            >
                                I am unable to donate right now
                            </button>
                        </div>
                    </>
                )}

                {status === "loading" && (
                    <div style={{ padding: "40px 0" }}>
                        <div style={{ width: "24px", height: "24px", border: "3px solid #fecaca", borderTopColor: "#e74c3c", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
                        <p style={{ color: "#888", fontSize: "14px" }}>Processing your acceptance...</p>
                        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                    </div>
                )}

                {status === "success" && (
                    <div style={{ padding: "20px 0" }}>
                        <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#e74c3c", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                                <path d="M9 16l4.5 4.5L23 10" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <h2 style={{ fontSize: "24px", fontFamily: "'Playfair Display', serif", fontWeight: 900, color: "#111", margin: "0 0 12px" }}>Thank You!</h2>
                        <p style={{ color: "#555", fontSize: "15px", lineHeight: 1.6, margin: "0 0 24px" }}>
                            You have successfully accepted the request. The patient's family has been notified and sent your contact number (<strong style={{ color: "#111" }}>{donorPhone}</strong>). They will contact you shortly to coordinate!
                        </p>
                        <button onClick={() => navigate("/")} style={{ background: "transparent", color: "#e74c3c", border: "1px solid #e74c3c", padding: "10px 24px", borderRadius: "6px", fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", cursor: "pointer" }}>Back to Home</button>
                    </div>
                )}

                {status === "error" && (
                    <div style={{ padding: "20px 0" }}>
                        <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#fff0f0", border: "1.5px solid #fecaca", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="#c0392b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </div>
                        <h2 style={{ fontSize: "22px", fontFamily: "'Playfair Display', serif", fontWeight: 900, color: "#111", margin: "0 0 12px" }}>Cannot Accept Request</h2>
                        <p style={{ color: "#c0392b", fontSize: "14px", background: "#fff5f5", padding: "12px", borderRadius: "6px", margin: "0 0 24px" }}>
                            {errorMsg}
                        </p>
                        <button onClick={() => navigate("/")} style={{ background: "#111", color: "#fff", border: "none", padding: "10px 24px", borderRadius: "6px", fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", cursor: "pointer" }}>Back to Home</button>
                    </div>
                )}

                {status === "denied" && (
                    <div style={{ padding: "20px 0" }}>
                        <p style={{ color: "#666", fontSize: "15px", lineHeight: 1.6, margin: "0 0 24px" }}>
                            No problem! We understand. We will continue matching this request with other donors in the area. Thank you for being registered on Blood Bridge!
                        </p>
                        <button onClick={() => navigate("/")} style={{ background: "#e5e5e5", color: "#555", border: "none", padding: "10px 24px", borderRadius: "6px", fontSize: "13px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", cursor: "pointer" }}>Return to Home</button>
                    </div>
                )}

            </div>
        </div>
    );
};

export default AcceptRequest;
