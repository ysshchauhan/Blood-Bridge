import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginDonor, loginReceiver } from "../api/api";

const Login = () => {
    const navigate = useNavigate();
    const [role, setRole] = useState("donor");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!phone.trim()) { setError("Please enter your phone number."); return; }
        setLoading(true);
        setError("");
        try {
            let data;
            if (role === "donor") {
                data = await loginDonor(phone.trim());
            } else {
                data = await loginReceiver(phone.trim());
            }
            // Save to localStorage
            localStorage.setItem("bb_user", JSON.stringify({
                role: data.role,
                phone: phone.trim(),
                name: data.user?.name || "",
                _id: data.user?._id || "",
                bloodGroup: data.user?.bloodGroup || "",
                pincode: data.user?.pincode || ""
            }));
            navigate("/dashboard");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#ffcccc]" style={styles.root}>
            {/* Background blobs */}
            <div style={styles.blob1} />
            <div style={styles.blob2} />

            <div style={styles.card}>
                {/* Logo */}
                <div style={styles.logo}>
                    <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
                        <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" fill="#e53e3e" />
                    </svg>
                    <span style={styles.logoText}>Blood Bridge</span>
                </div>

                <h1 style={styles.title}>Welcome Back</h1>
                <p style={styles.subtitle}>Sign in to access your dashboard</p>

                {/* Role Toggle */}
                <div style={styles.roleToggle}>
                    <button
                        style={{ ...styles.roleBtn, ...(role === "donor" ? styles.roleBtnActive : {}) }}
                        onClick={() => { setRole("donor"); setError(""); }}
                        type="button"
                    >
                        🩸 I'm a Donor
                    </button>
                    <button
                        style={{ ...styles.roleBtn, ...(role === "receiver" ? styles.roleBtnActive : {}) }}
                        onClick={() => { setRole("receiver"); setError(""); }}
                        type="button"
                    >
                        🏥 I Need Blood
                    </button>
                </div>

                <form onSubmit={handleLogin} style={styles.form}>
                    <label style={styles.label}>Registered Phone Number</label>
                    <div style={styles.inputWrap}>
                        <span style={styles.inputIcon}>📱</span>
                        <input
                            type="tel"
                            placeholder="Enter 10-digit phone number"
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            style={styles.input}
                            maxLength={10}
                        />
                    </div>

                    {error && (
                        <div style={styles.error}>
                            ⚠️ {error}
                        </div>
                    )}

                    <button type="submit" disabled={loading} style={styles.submitBtn}>
                        {loading ? (
                            <span style={styles.spinner} />
                        ) : (
                            `Sign In as ${role === "donor" ? "Donor" : "Receiver"}`
                        )}
                    </button>
                </form>

                <p style={styles.registerHint}>
                    Not registered yet?{" "}
                    <span
                        style={styles.registerLink}
                        onClick={() => navigate("/register")}
                    >
                        Register here
                    </span>
                </p>

                <div style={styles.infoBox}>
                    <p style={styles.infoText}>
                        <strong>Donor:</strong> Enter the phone number you registered with.<br />
                        <strong>Receiver:</strong> Enter the contact phone from your blood request.
                    </p>
                </div>
            </div>
        </div>
    );
};

const styles = {
    root: {
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1a0000 0%, #3d0000 40%, #7b1111 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', sans-serif",
    },
    blob1: {
        position: "absolute",
        top: "-120px",
        right: "-120px",
        width: "400px",
        height: "400px",
        borderRadius: "50%",
        background: "rgba(220,38,38,0.15)",
        filter: "blur(80px)",
    },
    blob2: {
        position: "absolute",
        bottom: "-80px",
        left: "-80px",
        width: "300px",
        height: "300px",
        borderRadius: "50%",
        background: "rgba(239,68,68,0.1)",
        filter: "blur(60px)",
    },
    card: {
        background: "rgba(255,255,255,0.97)",
        borderRadius: "24px",
        padding: "48px 40px",
        width: "100%",
        maxWidth: "440px",
        boxShadow: "0 32px 80px rgba(0,0,0,0.4)",
        position: "relative",
        zIndex: 1,
    },
    logo: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "28px",
        justifyContent: "center",
    },
    logoText: {
        fontSize: "22px",
        fontWeight: "800",
        color: "#b91c1c",
        letterSpacing: "-0.5px",
    },
    title: {
        fontSize: "28px",
        fontWeight: "800",
        color: "#111827",
        margin: "0 0 6px",
        textAlign: "center",
    },
    subtitle: {
        fontSize: "14px",
        color: "#6b7280",
        textAlign: "center",
        margin: "0 0 28px",
    },
    roleToggle: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        background: "#f3f4f6",
        borderRadius: "12px",
        padding: "4px",
        marginBottom: "28px",
        gap: "4px",
    },
    roleBtn: {
        padding: "12px 8px",
        borderRadius: "10px",
        border: "none",
        background: "transparent",
        cursor: "pointer",
        fontWeight: "600",
        fontSize: "14px",
        color: "#6b7280",
        transition: "all 0.2s",
    },
    roleBtnActive: {
        background: "#fff",
        color: "#b91c1c",
        boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
    },
    form: { display: "flex", flexDirection: "column", gap: "16px" },
    label: { fontSize: "13px", fontWeight: "600", color: "#374151" },
    inputWrap: {
        display: "flex",
        alignItems: "center",
        border: "2px solid #e5e7eb",
        borderRadius: "12px",
        padding: "0 14px",
        transition: "border 0.2s",
        background: "#f9fafb",
    },
    inputIcon: { fontSize: "18px", marginRight: "10px" },
    input: {
        border: "none",
        background: "transparent",
        flex: 1,
        padding: "14px 0",
        fontSize: "16px",
        outline: "none",
        color: "#111827",
    },
    error: {
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: "10px",
        padding: "12px 16px",
        fontSize: "13px",
        color: "#dc2626",
    },
    submitBtn: {
        background: "linear-gradient(135deg, #dc2626, #b91c1c)",
        color: "#fff",
        border: "none",
        borderRadius: "12px",
        padding: "16px",
        fontSize: "16px",
        fontWeight: "700",
        cursor: "pointer",
        marginTop: "4px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 20px rgba(220,38,38,0.35)",
        transition: "transform 0.2s",
    },
    spinner: {
        width: "20px",
        height: "20px",
        border: "3px solid rgba(255,255,255,0.3)",
        borderTop: "3px solid #fff",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
    },
    registerHint: {
        textAlign: "center",
        marginTop: "20px",
        fontSize: "13px",
        color: "#6b7280",
    },
    registerLink: {
        color: "#dc2626",
        fontWeight: "600",
        cursor: "pointer",
        textDecoration: "underline",
    },
    infoBox: {
        marginTop: "20px",
        background: "#fef9f9",
        border: "1px solid #f87171",
        borderRadius: "10px",
        padding: "12px 16px",
    },
    infoText: {
        fontSize: "12px",
        color: "#6b7280",
        lineHeight: "1.8",
        margin: 0,
    },
};

export default Login;
