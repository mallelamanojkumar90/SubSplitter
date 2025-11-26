"use client";

import Link from "next/link";
import { useSubscriptions } from "@/context/SubscriptionContext";
import { useState } from "react";

export default function CalendarPage() {
    const { subscriptions } = useSubscriptions();
    const [currentDate, setCurrentDate] = useState(new Date());

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const changeMonth = (offset: number) => {
        setCurrentDate(new Date(year, month + offset, 1));
    };

    const getSubsForDay = (day: number) => {
        return subscriptions.filter(sub => {
            const subDate = new Date(sub.date);
            // Simple check for monthly recurrence on the same day
            if (sub.cycle === "monthly") {
                return subDate.getDate() === day;
            }
            // Check for yearly recurrence
            if (sub.cycle === "yearly") {
                return subDate.getDate() === day && subDate.getMonth() === month;
            }
            // Weekly is harder without complex logic, skipping for simple view or assuming simple weekly
            return false;
        });
    };

    const renderCalendar = () => {
        const blanks = Array(firstDayOfMonth).fill(null);
        const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
        const totalSlots = [...blanks, ...days];

        return (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "10px" }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                    <div key={d} style={{ textAlign: "center", fontWeight: "bold", color: "var(--foreground-muted)", padding: "10px 0" }}>
                        {d}
                    </div>
                ))}
                {totalSlots.map((day, index) => {
                    if (!day) return <div key={index} />;

                    const subs = getSubsForDay(day);
                    const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;

                    return (
                        <div key={index} className="glass-card" style={{
                            minHeight: "80px",
                            padding: "5px",
                            background: isToday ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.05)",
                            border: isToday ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.1)"
                        }}>
                            <div style={{ textAlign: "right", fontSize: "0.8rem", marginBottom: "5px", color: "var(--foreground-muted)" }}>{day}</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                {subs.map(sub => (
                                    <div key={sub.id} style={{
                                        fontSize: "0.7rem",
                                        background: sub.color,
                                        color: "white",
                                        padding: "2px 4px",
                                        borderRadius: "4px",
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis"
                                    }} title={`${sub.name} - ₹${sub.cost}`}>
                                        {sub.icon} {sub.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <main className="container animate-fade-in" style={{ paddingBottom: "50px" }}>
            <header style={{ marginBottom: "30px", paddingTop: "20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                    <Link href="/" style={{ fontSize: "1.5rem", textDecoration: "none" }}>⬅️</Link>
                    <h1 className="text-gradient" style={{ fontSize: "2rem", margin: 0 }}>Calendar</h1>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                    <button onClick={() => changeMonth(-1)} style={{ background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "white" }}>◀</button>
                    <span style={{ fontSize: "1.2rem", fontWeight: "bold", minWidth: "120px", textAlign: "center" }}>{monthNames[month]} {year}</span>
                    <button onClick={() => changeMonth(1)} style={{ background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "white" }}>▶</button>
                </div>
            </header>

            {renderCalendar()}
        </main>
    );
}
