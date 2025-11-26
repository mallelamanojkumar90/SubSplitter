"use client";

import Link from "next/link";
import { useSubscriptions } from "@/context/SubscriptionContext";
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

export default function AnalyticsPage() {
    const { subscriptions, roommates, budgets, updateBudget } = useSubscriptions();

    // 1. Calculate Spending by Category
    const categoryDataMap: Record<string, number> = {};
    subscriptions.forEach(sub => {
        let monthlyCost = sub.cost;
        if (sub.cycle === "yearly") monthlyCost = sub.cost / 12;
        if (sub.cycle === "weekly") monthlyCost = sub.cost * 4;

        const cat = sub.category || "Other";
        categoryDataMap[cat] = (categoryDataMap[cat] || 0) + monthlyCost;
    });

    const pieData = Object.keys(categoryDataMap).map(cat => ({
        name: cat,
        value: parseFloat(categoryDataMap[cat].toFixed(2))
    }));

    const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AF19FF", "#FF4560"];

    // 2. Calculate Cost Share per Roommate
    const roommateShareMap: Record<string, number> = {};
    roommates.forEach(r => roommateShareMap[r.name] = 0);

    subscriptions.forEach(sub => {
        let monthlyCost = sub.cost;
        if (sub.cycle === "yearly") monthlyCost = sub.cost / 12;
        if (sub.cycle === "weekly") monthlyCost = sub.cost * 4;

        const splitAmount = monthlyCost / sub.sharedBy.length;
        sub.sharedBy.forEach(person => {
            if (roommateShareMap[person] !== undefined) {
                roommateShareMap[person] += splitAmount;
            }
        });
    });

    const barData = Object.keys(roommateShareMap).map(name => ({
        name,
        share: parseFloat(roommateShareMap[name].toFixed(2))
    }));

    const handleExport = () => {
        const headers = ["Name", "Cost", "Cycle", "Category", "Date", "Shared By"];
        const rows = subscriptions.map(sub => [
            sub.name,
            sub.cost.toString(),
            sub.cycle,
            sub.category,
            sub.date,
            sub.sharedBy.join(", ")
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "subscriptions_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <main className="container animate-fade-in" style={{ paddingBottom: "50px" }}>
            <header style={{ marginBottom: "30px", paddingTop: "20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                    <Link href="/" style={{ fontSize: "1.5rem", textDecoration: "none" }}>⬅️</Link>
                    <h1 className="text-gradient" style={{ fontSize: "2rem", margin: 0 }}>Analytics</h1>
                </div>
                <button
                    onClick={handleExport}
                    className="btn-primary"
                    style={{ padding: "8px 16px", fontSize: "0.9rem" }}
                >
                    📥 Export CSV
                </button>
            </header>

            {/* Pie Chart Section */}
            <section className="glass-card" style={{ padding: "20px", marginBottom: "30px" }}>
                <h2 style={{ marginBottom: "20px", textAlign: "center" }}>Spending by Category</h2>
                <div style={{ width: "100%", height: 300 }}>
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: "#1a1a2e", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)" }} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Budget Section */}
            <section className="glass-card" style={{ padding: "20px", marginBottom: "30px" }}>
                <h2 style={{ marginBottom: "20px", textAlign: "center" }}>Monthly Budgets</h2>
                <div style={{ display: "grid", gap: "15px" }}>
                    {Object.keys(categoryDataMap).map(cat => {
                        const spent = categoryDataMap[cat] || 0;
                        const limit = budgets[cat] || 0;
                        const percent = limit > 0 ? (spent / limit) * 100 : 0;
                        const isOver = limit > 0 && spent > limit;

                        return (
                            <div key={cat}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                                    <span>{cat}</span>
                                    <span>
                                        ₹{spent.toFixed(0)} /
                                        {limit > 0 ? ` ₹${limit}` : " No Limit"}
                                    </span>
                                </div>
                                <div style={{ height: "8px", background: "rgba(255,255,255,0.1)", borderRadius: "4px", overflow: "hidden", marginBottom: "5px" }}>
                                    <div style={{
                                        height: "100%",
                                        width: `${Math.min(percent, 100)}%`,
                                        background: isOver ? "var(--danger)" : "var(--success)",
                                        transition: "width 0.5s ease"
                                    }} />
                                </div>
                                <input
                                    type="number"
                                    placeholder="Set Limit"
                                    defaultValue={limit || ""}
                                    onBlur={(e) => {
                                        const val = parseFloat(e.target.value);
                                        if (!isNaN(val)) updateBudget(cat, val);
                                    }}
                                    style={{
                                        width: "100%",
                                        padding: "5px",
                                        borderRadius: "4px",
                                        border: "none",
                                        background: "rgba(255,255,255,0.05)",
                                        color: "white",
                                        fontSize: "0.8rem"
                                    }}
                                />
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Spending Trends (Last 6 Months) */}
            <section className="glass-card" style={{ padding: "20px", marginBottom: "30px" }}>
                <h2 style={{ marginBottom: "20px", textAlign: "center" }}>Spending Trends</h2>
                <div style={{ width: "100%", height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={(() => {
                            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
                            const totalMonthly = subscriptions.reduce((acc, sub) => {
                                let monthlyCost = sub.cost;
                                if (sub.cycle === "yearly") monthlyCost = sub.cost / 12;
                                if (sub.cycle === "weekly") monthlyCost = sub.cost * 4;
                                return acc + monthlyCost;
                            }, 0);

                            return months.map((month, index) => ({
                                month,
                                spending: totalMonthly + (Math.random() * 500 - 250) // Simulated variation
                            }));
                        })()}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="month" stroke="#ccc" />
                            <YAxis stroke="#ccc" />
                            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.1)' }} contentStyle={{ backgroundColor: "#1a1a2e", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)" }} />
                            <Bar dataKey="spending" fill="#8884d8" radius={[5, 5, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* Savings Calculator */}
            <section className="glass-card" style={{ padding: "20px", marginBottom: "30px" }}>
                <h2 style={{ marginBottom: "20px", textAlign: "center" }}>💰 Savings Calculator</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" }}>
                    {subscriptions.map(sub => {
                        let monthlyCost = sub.cost;
                        if (sub.cycle === "yearly") monthlyCost = sub.cost / 12;
                        if (sub.cycle === "weekly") monthlyCost = sub.cost * 4;

                        const yearlySavings = monthlyCost * 12;

                        return (
                            <div key={sub.id} className="glass-card" style={{ padding: "15px", border: "1px solid rgba(255,255,255,0.1)" }}>
                                <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>{sub.icon}</div>
                                <h4 style={{ marginBottom: "8px", fontSize: "1rem" }}>{sub.name}</h4>
                                <p style={{ color: "var(--foreground-muted)", fontSize: "0.85rem", marginBottom: "5px" }}>
                                    Monthly: ₹{monthlyCost.toFixed(0)}
                                </p>
                                <p style={{ color: "var(--success)", fontSize: "0.9rem", fontWeight: "600" }}>
                                    If cancelled: Save ₹{yearlySavings.toFixed(0)}/year
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Bar Chart Section */}
            <section className="glass-card" style={{ padding: "20px" }}>
                <h2 style={{ marginBottom: "20px", textAlign: "center" }}>Monthly Share per Person</h2>
                <div style={{ width: "100%", height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#ccc" />
                            <YAxis stroke="#ccc" />
                            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.1)' }} contentStyle={{ backgroundColor: "#1a1a2e", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)" }} />
                            <Bar dataKey="share" fill="#82ca9d" radius={[5, 5, 0, 0]}>
                                {barData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </main>
    );
}
