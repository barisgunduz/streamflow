import React from "react";

export default function Landing() {
    return (
        <div style={{ background: "#ffffff", color: "#0f172a", fontFamily: "system-ui" }}>

            {/* HERO */}
            <section style={{ padding: "120px 24px 80px", textAlign: "center" }}>
                <h1 style={{ fontSize: "56px", marginBottom: 12 }}>
                    StreamFlow
                </h1>
                <p style={{ maxWidth: 720, margin: "0 auto", fontSize: 18, color: "#475569" }}>
                    A centralized social scheduling & live discovery platform for streamers and communities.
                </p>

                <div style={{ marginTop: 36 }}>
                    <a href="/login" style={{
                        background: "#2563eb",
                        color: "#fff",
                        padding: "14px 32px",
                        borderRadius: 10,
                        fontWeight: 600,
                        textDecoration: "none"
                    }}>
                        Open Dashboard
                    </a>
                </div>
            </section>

            {/* OVERVIEW */}
            <section style={{ padding: "80px 24px", background: "#f8fafc" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48 }}>
                    <div>
                        <h2>What is StreamFlow?</h2>
                        <p style={{ marginTop: 12, color: "#475569" }}>
                            StreamFlow brings all streamer schedules, live activity, discovery and community tools
                            into a single platform. No more scattered schedules, lost announcements or broken discovery.
                        </p>
                        <p style={{ marginTop: 12, color: "#475569" }}>
                            It is designed for both creators and viewers: creators manage their presence,
                            viewers never miss a stream.
                        </p>
                    </div>

                    <div style={{
                        background: "#e5e7eb",
                        borderRadius: 16,
                        height: 280,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#64748b"
                    }}>
                        Dashboard Screenshot Placeholder
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section style={{ padding: "80px 24px" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
                    <h2>Core Features</h2>

                    <div style={{
                        marginTop: 48,
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: 24
                    }}>
                        {[
                            ["📅", "Unified Calendar", "All stream schedules in one view"],
                            ["🔴", "Live Tracking", "Instant live detection & notifications"],
                            ["👤", "Public Profiles", "Creator pages with widgets & socials"],
                            ["⚡", "Discovery Engine", "Featured creators via smart scoring"],
                            ["🧩", "Widget System", "Sponsors, donate & custom content"],
                            ["🛡", "Admin Control", "Verification, bans & system metrics"]
                        ].map((f, i) => (
                            <div key={i} style={{
                                border: "1px solid #e5e7eb",
                                borderRadius: 16,
                                padding: 24,
                                textAlign: "left"
                            }}>
                                <div style={{ fontSize: 28 }}>{f[0]}</div>
                                <h3 style={{ marginTop: 12 }}>{f[1]}</h3>
                                <p style={{ marginTop: 6, color: "#64748b" }}>{f[2]}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PREVIEWS */}
            <section style={{ padding: "80px 24px", background: "#f8fafc" }}>
                <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
                    <h2>Platform Preview</h2>

                    <div style={{
                        marginTop: 48,
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr",
                        gap: 24
                    }}>
                        {[1, 2, 3].map(n => (
                            <div key={n} style={{
                                background: "#e5e7eb",
                                borderRadius: 16,
                                height: 220,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#64748b"
                            }}>
                                Screenshot {n}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section style={{ padding: "100px 24px", textAlign: "center" }}>
                <h2>One platform. Every stream.</h2>
                <p style={{ marginTop: 12, color: "#64748b" }}>
                    Build your presence, grow your community, never miss a broadcast.
                </p>

                <div style={{ marginTop: 32 }}>
                    <a href="/login" style={{
                        background: "#2563eb",
                        color: "#fff",
                        padding: "14px 32px",
                        borderRadius: 10,
                        fontWeight: 600,
                        textDecoration: "none"
                    }}>
                        Enter StreamFlow
                    </a>
                </div>
            </section>

        </div>
    );
}
