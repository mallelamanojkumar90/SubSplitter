"use client";

import Link from "next/link";
import { useSubscriptions } from "@/context/SubscriptionContext";

export default function SettlementPage() {
    const { subscriptions, roommates } = useSubscriptions();

    // 1. Calculate Net Balances
    const balances: Record<string, number> = {};
    roommates.forEach(r => balances[r.name] = 0);

    subscriptions.forEach(sub => {
        let cost = sub.cost;
        if (sub.cycle === "yearly") cost = sub.cost / 12;
        if (sub.cycle === "weekly") cost = sub.cost * 4;

        const payer = sub.paidBy || "You";
        const splitCount = sub.sharedBy.length;
        const splitAmount = cost / splitCount;

        // Payer gets positive balance (money owed to them)
        if (balances[payer] !== undefined) {
            balances[payer] += cost;
        }

        // Consumers get negative balance (money they owe)
        sub.sharedBy.forEach(person => {
            if (balances[person] !== undefined) {
                balances[person] -= splitAmount;
            }
        });
    });

    // 2. Simplify Debts (Greedy Algorithm)
    const debtors: { name: string; amount: number }[] = [];
    const creditors: { name: string; amount: number }[] = [];

    Object.entries(balances).forEach(([name, amount]) => {
        if (amount < -0.01) debtors.push({ name, amount }); // Negative balance = owes money
        if (amount > 0.01) creditors.push({ name, amount }); // Positive balance = owed money
    });

    debtors.sort((a, b) => a.amount - b.amount); // Ascending (most negative first)
    creditors.sort((a, b) => b.amount - a.amount); // Descending (most positive first)

    const transactions: { from: string; to: string; amount: number }[] = [];

    let i = 0; // debtor index
    let j = 0; // creditor index

    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];

        const amount = Math.min(Math.abs(debtor.amount), creditor.amount);

        transactions.push({ from: debtor.name, to: creditor.name, amount });

        debtor.amount += amount;
        creditor.amount -= amount;

        if (Math.abs(debtor.amount) < 0.01) i++;
        if (creditor.amount < 0.01) j++;
    }

    return (
        <main className="container animate-fade-in" style={{ paddingBottom: "50px" }}>
            <header style={{ marginBottom: "30px", paddingTop: "20px", display: "flex", alignItems: "center", gap: "15px" }}>
                <Link href="/" style={{ fontSize: "1.5rem", textDecoration: "none" }}>⬅️</Link>
                <h1 className="text-gradient" style={{ fontSize: "2rem", margin: 0 }}>Settlement</h1>
            </header>

            <section className="glass-card" style={{ padding: "20px", marginBottom: "30px" }}>
                <h2 style={{ marginBottom: "20px" }}>Net Balances</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {Object.entries(balances).map(([name, amount]) => (
                        <div key={name} style={{ display: "flex", justifyContent: "space-between", padding: "10px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                            <span>{name}</span>
                            <span style={{ color: amount >= 0 ? "var(--success)" : "var(--danger)", fontWeight: "bold" }}>
                                {amount >= 0 ? `+₹${amount.toFixed(2)}` : `-₹${Math.abs(amount).toFixed(2)}`}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <h2 style={{ marginBottom: "20px" }}>Suggested Payments</h2>
                {transactions.length === 0 ? (
                    <p style={{ textAlign: "center", color: "var(--foreground-muted)" }}>All settled up! 🎉</p>
                ) : (
                    <div style={{ display: "grid", gap: "15px" }}>
                        {transactions.map((t, idx) => (
                            <div key={idx} className="glass-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "15px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <span style={{ fontWeight: "bold", color: "var(--danger)" }}>{t.from}</span>
                                    <span style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>pays</span>
                                    <span style={{ fontWeight: "bold", color: "var(--success)" }}>{t.to}</span>
                                </div>
                                <div style={{ fontWeight: "bold", fontSize: "1.2rem" }}>
                                    ₹{t.amount.toFixed(2)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
