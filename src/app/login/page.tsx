"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const router = useRouter();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: name,
                        },
                    },
                });
                if (error) throw error;
                setMessage("Check your email for the confirmation link!");
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                router.push("/");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="container animate-fade-in" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
            <div className="glass-card" style={{ width: "100%", maxWidth: "400px", padding: "30px" }}>
                <h1 className="text-gradient" style={{ textAlign: "center", marginBottom: "30px" }}>
                    {isSignUp ? "Create Account" : "Welcome Back"}
                </h1>

                {error && (
                    <div style={{ background: "rgba(255, 77, 77, 0.2)", color: "#ff4d4d", padding: "10px", borderRadius: "8px", marginBottom: "20px", fontSize: "0.9rem" }}>
                        {error}
                    </div>
                )}

                {message && (
                    <div style={{ background: "rgba(76, 175, 80, 0.2)", color: "#4CAF50", padding: "10px", borderRadius: "8px", marginBottom: "20px", fontSize: "0.9rem" }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleAuth} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                    {isSignUp && (
                        <div>
                            <label style={{ display: "block", marginBottom: "5px", color: "var(--foreground-muted)" }}>Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required={isSignUp}
                                style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                            />
                        </div>
                    )}
                    <div>
                        <label style={{ display: "block", marginBottom: "5px", color: "var(--foreground-muted)" }}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                        />
                    </div>

                    <div>
                        <label style={{ display: "block", marginBottom: "5px", color: "var(--foreground-muted)" }}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                        style={{ marginTop: "10px", opacity: loading ? 0.7 : 1 }}
                    >
                        {loading ? "Loading..." : (isSignUp ? "Sign Up" : "Log In")}
                    </button>
                </form>

                <div style={{ marginTop: "20px", textAlign: "center", fontSize: "0.9rem", color: "var(--foreground-muted)" }}>
                    {isSignUp ? "Already have an account? " : "Don't have an account? "}
                    <button
                        onClick={() => setIsSignUp(!isSignUp)}
                        style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", textDecoration: "underline" }}
                    >
                        {isSignUp ? "Log In" : "Sign Up"}
                    </button>
                </div>

                <div style={{ marginTop: "20px", textAlign: "center" }}>
                    <Link href="/" style={{ color: "var(--foreground-muted)", textDecoration: "none", fontSize: "0.9rem" }}>
                        ← Back to Home
                    </Link>
                </div>
            </div>
        </main>
    );
}
