"use client";

import Link from "next/link";
import { useSubscriptions } from "@/context/SubscriptionContext";

export default function HistoryPage() {
    const { history } = useSubscriptions();

    const getIcon = (type: string) => {
        switch (type) {
            case "payment": return "💰";
            case "update": return "✏️";
            case "system": return "⚙️";
            default: return "📝";
        }
    };

    return (
        <main className="container animate-fade-in" style={{ paddingBottom: "50px" }}>
            <header style={{ marginBottom: "30px", paddingTop: "20px", display: "flex", alignItems: "center", gap: "15px" }}>
                <Link href="/" style={{ fontSize: "1.5rem", textDecoration: "none" }}>⬅️</Link>
                <h1 className="text-gradient" style={{ fontSize: "2rem", margin: 0 }}>Activity Log</h1>
            </header>

            <section className="glass-card" style={{ padding: "20px" }}>
                {history.length === 0 ? (
                    <p style={{ textAlign: "center", color: "var(--foreground-muted)" }}>No activity yet.</p>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                        {history.map((log) => (
                            <div key={log.id} style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "15px",
                                padding: "10px",
                                borderBottom: "1px solid rgba(255,255,255,0.05)"
                            }}>
                                <div style={{ fontSize: "1.5rem" }}>{getIcon(log.type)}</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: "1rem" }}>{log.message}</div>
                                    <div style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>
                                        {new Date(log.date).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
