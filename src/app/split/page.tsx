"use client";

import Link from "next/link";
import { useSubscriptions, Roommate } from "@/context/SubscriptionContext";
import { useState } from "react";

export default function SplitPage() {
    const { subscriptions, roommates, addRoommate, deleteRoommate, updateRoommate, paidStatus, togglePaidStatus } = useSubscriptions();
    const [isRoommateModalOpen, setIsRoommateModalOpen] = useState(false);
    const [newRoommateName, setNewRoommateName] = useState("");

    // Detail & Edit Profile State
    const [selectedRoommate, setSelectedRoommate] = useState<Roommate | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingRoommate, setEditingRoommate] = useState<Roommate | null>(null);
    const [editName, setEditName] = useState("");
    const [editAvatar, setEditAvatar] = useState("");
    const [editColor, setEditColor] = useState("");

    // Calculate split
    const balances: Record<string, number> = {};
    roommates.forEach(r => balances[r.name] = 0);

    subscriptions.forEach(sub => {
        let monthlyCost = sub.cost;
        // Normalize to monthly cost for the split view
        if (sub.cycle === "yearly") monthlyCost = sub.cost / 12;
        if (sub.cycle === "weekly") monthlyCost = sub.cost * 4;

        const splitAmount = monthlyCost / sub.sharedBy.length;
        sub.sharedBy.forEach(person => {
            if (balances[person] !== undefined) {
                balances[person] += splitAmount;
            }
        });
    });

    const handleRoommateClick = (roommate: Roommate) => {
        setSelectedRoommate(roommate);
        setIsDetailModalOpen(true);
    };

    const handleOpenEdit = (roommate: Roommate) => {
        setEditingRoommate(roommate);
        setEditName(roommate.name);
        setEditAvatar(roommate.avatar);
        setEditColor(roommate.color);
        setIsEditModalOpen(true);
        // Close detail modal if open
        setIsDetailModalOpen(false);
    };

    const handleUpdateRoommate = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingRoommate && editName.trim()) {
            updateRoommate(editingRoommate.name, editName.trim(), editAvatar, editColor);
            setIsEditModalOpen(false);
            setEditingRoommate(null);
        }
    };

    const handleAddRoommate = (e: React.FormEvent) => {
        e.preventDefault();
        if (newRoommateName.trim()) {
            addRoommate(newRoommateName.trim());
            setNewRoommateName("");
        }
    };

    const handleSendNotification = async () => {
        let message = "📢 Subscription Split Update:\n\n";
        let hasUnpaid = false;

        roommates.forEach(r => {
            if (r.name !== "You" && !paidStatus[r.name]) {
                message += `${r.name} owes: ₹${balances[r.name].toFixed(2)}\n`;
                hasUnpaid = true;
            }
        });

        if (!hasUnpaid) {
            alert("Everyone has paid! 🎉");
            return;
        }

        message += "\nPlease pay by the 5th! 💸";

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Subscription Split',
                    text: message,
                });
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            // Fallback to WhatsApp
            const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
            window.open(url, '_blank');
        }
    };

    return (
        <main className="container animate-fade-in" style={{ position: "relative", paddingBottom: "100px" }}>
            <header style={{ marginBottom: "30px", paddingTop: "20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                    <Link href="/" style={{ marginRight: "15px", fontSize: "1.5rem", textDecoration: "none" }}>
                        ⬅️
                    </Link>
                    <h1 className="text-gradient" style={{ fontSize: "2rem", margin: 0 }}>
                        Split Costs
                    </h1>
                </div>
                <button
                    onClick={() => setIsRoommateModalOpen(true)}
                    style={{
                        background: "rgba(255,255,255,0.1)",
                        border: "1px solid rgba(255,255,255,0.2)",
                        borderRadius: "50%",
                        width: "40px",
                        height: "40px",
                        cursor: "pointer",
                        fontSize: "1.2rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    👥
                </button>
            </header>

            {/* Summary Cards */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "15px", marginBottom: "40px" }}>
                {roommates.map((person, index) => (
                    <div
                        key={index}
                        className="glass-card"
                        style={{
                            textAlign: "center",
                            padding: "20px",
                            position: "relative",
                            transition: "transform 0.2s",
                            opacity: paidStatus[person.name] ? 0.7 : 1,
                            border: paidStatus[person.name] ? "1px solid var(--success)" : "none"
                        }}
                    >
                        <div
                            onClick={() => handleOpenEdit(person)}
                            style={{
                                position: "absolute",
                                top: "10px",
                                right: "10px",
                                cursor: "pointer",
                                fontSize: "0.8rem",
                                opacity: 0.7,
                                zIndex: 10
                            }}
                        >
                            ✏️
                        </div>
                        <div onClick={() => handleRoommateClick(person)} style={{ cursor: "pointer" }}>
                            <div style={{
                                fontSize: "2rem",
                                marginBottom: "10px",
                                position: "relative",
                                width: "60px",
                                height: "60px",
                                borderRadius: "50%",
                                background: `rgba(${parseInt(person.color.slice(1, 3), 16)}, ${parseInt(person.color.slice(3, 5), 16)}, ${parseInt(person.color.slice(5, 7), 16)}, 0.2)`,
                                color: person.color,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                margin: "0 auto 10px",
                                border: `2px solid ${person.color}`
                            }}>
                                {person.avatar}
                                {paidStatus[person.name] && (
                                    <span style={{ position: "absolute", bottom: -5, right: -5, fontSize: "1rem" }}>✅</span>
                                )}
                            </div>
                            <h3 style={{ marginBottom: "5px" }}>{person.name}</h3>
                            <p style={{
                                fontSize: "1.2rem",
                                fontWeight: "bold",
                                color: paidStatus[person.name] ? "var(--success)" : (person.name === "You" ? "var(--primary)" : "var(--foreground)")
                            }}>
                                {paidStatus[person.name] ? "Paid" : `₹${balances[person.name]?.toFixed(2) || "0.00"}`}
                            </p>
                            <p style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>
                                {paidStatus[person.name] ? "Settled" : "to pay"}
                            </p>
                        </div>
                    </div>
                ))}
            </section>

            {/* Detailed Breakdown */}
            <section>
                <h3 style={{ marginBottom: "20px", color: "var(--foreground-muted)" }}>Breakdown by Subscription</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                    {subscriptions.map((sub, index) => (
                        <div key={index} className="glass-card" style={{ padding: "15px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                                <h4 style={{ fontSize: "1.1rem" }}>{sub.name}</h4>
                                <span style={{ fontWeight: "bold" }}>₹{sub.cost.toFixed(2)}</span>
                            </div>
                            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                                {sub.sharedBy.map((person, pIndex) => (
                                    <span key={pIndex} style={{
                                        fontSize: "0.8rem",
                                        background: "rgba(255,255,255,0.1)",
                                        padding: "4px 8px",
                                        borderRadius: "8px",
                                        border: "1px solid rgba(255,255,255,0.2)"
                                    }}>
                                        {person} (₹{(sub.cost / sub.sharedBy.length).toFixed(2)})
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div style={{ marginTop: "40px", textAlign: "center" }}>
                <button onClick={handleSendNotification} className="btn-primary" style={{ width: "100%" }}>
                    Send Reminders 🔔
                </button>
            </div>

            {/* Manage Roommates Modal */}
            {isRoommateModalOpen && (
                <div style={{
                    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                    background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)",
                    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
                }}>
                    <div className="glass-card" style={{ width: "90%", maxWidth: "400px", background: "#1a1a2e" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                            <h2>Manage Roommates</h2>
                            <button onClick={() => setIsRoommateModalOpen(false)} style={{ background: "none", border: "none", color: "white", fontSize: "1.5rem", cursor: "pointer" }}>×</button>
                        </div>

                        <div style={{ maxHeight: "300px", overflowY: "auto", marginBottom: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                            {roommates.map((r) => (
                                <div key={r.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "8px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                        <span>{r.avatar}</span>
                                        <span>{r.name}</span>
                                    </div>
                                    {r.name !== "You" && (
                                        <button
                                            onClick={() => deleteRoommate(r.name)}
                                            style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem" }}
                                        >
                                            🗑️
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <form onSubmit={handleAddRoommate} style={{ display: "flex", gap: "10px" }}>
                            <input
                                type="text"
                                placeholder="New Name"
                                value={newRoommateName}
                                onChange={(e) => setNewRoommateName(e.target.value)}
                                style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "none", background: "rgba(255,255,255,0.1)", color: "white" }}
                            />
                            <button type="submit" className="btn-primary" style={{ padding: "0 20px" }}>
                                Add
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Roommate Detail Modal */}
            {isDetailModalOpen && selectedRoommate && (
                <div style={{
                    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                    background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)",
                    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
                }}>
                    <div className="glass-card" style={{ width: "90%", maxWidth: "400px", background: "#1a1a2e", maxHeight: "80vh", overflowY: "auto" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                                <div style={{ fontSize: "3rem" }}>{selectedRoommate.avatar}</div>
                                <div>
                                    <h2 style={{ fontSize: "1.5rem" }}>{selectedRoommate.name}</h2>
                                    <button
                                        onClick={() => handleOpenEdit(selectedRoommate)}
                                        style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", fontSize: "0.9rem", textDecoration: "underline", padding: 0 }}
                                    >
                                        Edit Profile
                                    </button>
                                </div>
                            </div>
                            <button onClick={() => setIsDetailModalOpen(false)} style={{ background: "none", border: "none", color: "white", fontSize: "1.5rem", cursor: "pointer" }}>×</button>
                        </div>

                        <h3 style={{ marginBottom: "15px", color: "var(--foreground-muted)" }}>Shared Subscriptions</h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
                            {subscriptions.filter(sub => sub.sharedBy.includes(selectedRoommate.name)).map(sub => (
                                <div key={sub.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "8px" }}>
                                    <div>
                                        <div style={{ fontWeight: "bold" }}>{sub.name}</div>
                                        <div style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>Total: ₹{sub.cost}</div>
                                    </div>
                                    <div style={{ textAlign: "right" }}>
                                        <div style={{ fontWeight: "bold", color: "var(--primary)" }}>
                                            ₹{(sub.cost / sub.sharedBy.length).toFixed(2)}
                                        </div>
                                        <div style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>Your Share</div>
                                    </div>
                                </div>
                            ))}
                            {subscriptions.filter(sub => sub.sharedBy.includes(selectedRoommate.name)).length === 0 && (
                                <p style={{ textAlign: "center", color: "var(--foreground-muted)", fontStyle: "italic" }}>No shared subscriptions.</p>
                            )}
                        </div>

                        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "15px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                            <span style={{ fontSize: "1.1rem" }}>Total to Pay:</span>
                            <span style={{ fontSize: "1.5rem", fontWeight: "bold", color: "var(--success)" }}>
                                ₹{balances[selectedRoommate.name]?.toFixed(2) || "0.00"}
                            </span>
                        </div>

                        <button
                            onClick={() => togglePaidStatus(selectedRoommate.name)}
                            className="btn-primary"
                            style={{
                                width: "100%",
                                background: paidStatus[selectedRoommate.name] ? "rgba(255,255,255,0.1)" : "var(--success)",
                                border: paidStatus[selectedRoommate.name] ? "1px solid rgba(255,255,255,0.2)" : "none"
                            }}
                        >
                            {paidStatus[selectedRoommate.name] ? "Mark as Unpaid ❌" : "Mark as Paid ✅"}
                        </button>
                    </div>
                </div>
            )}

            {/* Edit Profile Modal */}
            {isEditModalOpen && editingRoommate && (
                <div style={{
                    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                    background: "rgba(0,0,0,0.9)", backdropFilter: "blur(5px)",
                    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 110
                }}>
                    <div className="glass-card" style={{ width: "90%", maxWidth: "350px", background: "#1a1a2e" }}>
                        <h3 style={{ marginBottom: "20px" }}>Edit Profile</h3>
                        <form onSubmit={handleUpdateRoommate} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                            <div>
                                <label style={{ display: "block", marginBottom: "5px", fontSize: "0.9rem", color: "var(--foreground-muted)" }}>Name</label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "none", background: "rgba(255,255,255,0.1)", color: "white" }}
                                    required
                                />
                            </div>

                            <div>
                                <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--foreground-muted)" }}>Avatar</label>
                                <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "5px" }}>
                                    {["👨", "👩", "🧑", "👧", "👦", "👵", "👴", "👽", "🤖", "🐶", "🐱", "🦊"].map(emoji => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            onClick={() => setEditAvatar(emoji)}
                                            style={{
                                                fontSize: "1.5rem",
                                                background: editAvatar === emoji ? "rgba(255,255,255,0.2)" : "transparent",
                                                border: "none",
                                                borderRadius: "8px",
                                                padding: "5px",
                                                cursor: "pointer"
                                            }}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--foreground-muted)" }}>Color</label>
                                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                                    {["#FF5722", "#E91E63", "#9C27B0", "#673AB7", "#3F51B5", "#2196F3", "#00BCD4", "#009688", "#4CAF50", "#8BC34A", "#FFC107", "#FF9800"].map(color => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setEditColor(color)}
                                            style={{
                                                width: "30px",
                                                height: "30px",
                                                borderRadius: "50%",
                                                background: color,
                                                border: editColor === color ? "2px solid white" : "none",
                                                cursor: "pointer",
                                                boxShadow: editColor === color ? `0 0 10px ${color}` : "none"
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                                {editingRoommate.name !== "You" && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (confirm(`Delete ${editingRoommate.name}?`)) {
                                                deleteRoommate(editingRoommate.name);
                                                setIsEditModalOpen(false);
                                            }
                                        }}
                                        style={{ flex: 1, padding: "12px", borderRadius: "8px", background: "rgba(255, 77, 77, 0.2)", color: "#ff4d4d", cursor: "pointer", border: "1px solid #ff4d4d" }}
                                    >
                                        Delete
                                    </button>
                                )}
                                <button type="button" onClick={() => setIsEditModalOpen(false)} style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "none", background: "rgba(255,255,255,0.1)", color: "white", cursor: "pointer" }}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                                    Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}
