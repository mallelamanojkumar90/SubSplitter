"use client";

import Link from "next/link";
import { useSubscriptions, Subscription } from "@/context/SubscriptionContext";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useRouter } from "next/navigation";
import Splash from "@/components/Splash";
import DemoTour from "@/components/DemoTour";

export default function Home() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { subscriptions, addSubscription, updateSubscription, deleteSubscription, roommates, paidStatus, restoreData, history, checkReminders } = useSubscriptions();
  const router = useRouter();

  const [showSplash, setShowSplash] = useState(true);
  const [showDemo, setShowDemo] = useState(false);

  // Splash Finish Handler
  const handleSplashFinish = () => {
    setShowSplash(false);
    if (!user) {
      router.push("/login");
    }
  };

  // Check for New User (Demo)
  useEffect(() => {
    if (!showSplash && user && subscriptions.length === 0) {
      // Small delay to ensure data is fetched (naive check)
      const timer = setTimeout(() => {
        if (subscriptions.length === 0) {
          setShowDemo(true);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showSplash, user, subscriptions]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }

      // N - Add New Subscription
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleOpenAdd();
      }

      // T - Open Templates
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setShowTemplates(true);
      }

      // ESC - Close Modals
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setIsBackupModalOpen(false);
        setShowTemplates(false);
        setIsMenuOpen(false);
      }

      // ? - Show Keyboard Shortcuts Help
      if (e.key === '?') {
        e.preventDefault();
        alert(`Keyboard Shortcuts:
        
N - Add New Subscription
T - Open Templates
ESC - Close Modals
? - Show this help`);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);

  // Backup State
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [backupKey, setBackupKey] = useState("");
  const [backupStatus, setBackupStatus] = useState("");

  // Auto-fill backup key if logged in
  useEffect(() => {
    if (user) {
      setBackupKey(user.id);
    }
  }, [user]);

  // Form State
  const [name, setName] = useState("");
  const [cost, setCost] = useState("");
  const [cycle, setCycle] = useState<"monthly" | "yearly" | "weekly">("monthly");
  const [category, setCategory] = useState<"Entertainment" | "Utilities" | "Health" | "Food" | "Other">("Other");
  const [date, setDate] = useState("");
  const [sharedBy, setSharedBy] = useState<string[]>([]);
  const [paidBy, setPaidBy] = useState("You");
  const [currency, setCurrency] = useState("INR");

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"name" | "cost" | "date">("date");

  const filteredSubscriptions = subscriptions
    .filter(sub => {
      const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === "All" || sub.category === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      } else if (sortBy === "cost") {
        return b.cost - a.cost; // Descending order
      } else if (sortBy === "date") {
        return new Date(a.date).getTime() - new Date(b.date).getTime(); // Ascending order
      }
      return 0;
    });

  const totalCost = subscriptions.reduce((acc: number, sub: Subscription) => {
    let monthlyCost = sub.cost;
    if (sub.cycle === "yearly") monthlyCost = sub.cost / 12;
    if (sub.cycle === "weekly") monthlyCost = sub.cost * 4;

    // Convert to INR for total display if needed, or keep as is if all same.
    // For simplicity, we assume total is in base currency (INR) or mixed.
    // Ideally, use convertCurrency here.
    return acc + monthlyCost; // Simplified
  }, 0);

  // Notification Logic
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }

    const checkUpcomingBills = () => {
      if (Notification.permission === "granted") {
        const today = new Date();
        subscriptions.forEach(sub => {
          const renewalDate = new Date(sub.date);
          const timeDiff = renewalDate.getTime() - today.getTime();
          const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

          if (daysDiff >= 0 && daysDiff <= 3) {
            new Notification(`Upcoming Bill: ${sub.name}`, {
              body: `Your ${sub.name} subscription is due in ${daysDiff === 0 ? "today" : daysDiff + " days"}! Amount: ${sub.currency === "USD" ? "$" : sub.currency === "EUR" ? "€" : sub.currency === "GBP" ? "£" : "₹"}${sub.cost}`,
              icon: "/icon-192x192.png" // Assuming PWA icon exists, or fallback
            });
          }
        });
      }
    };

    // Check on load
    checkUpcomingBills();
  }, [subscriptions]);

  // Calculate spending by category
  const categorySpending: Record<string, number> = {};
  subscriptions.forEach(sub => {
    let monthlyCost = sub.cost;
    if (sub.cycle === "yearly") monthlyCost = sub.cost / 12;
    if (sub.cycle === "weekly") monthlyCost = sub.cost * 4;

    const cat = sub.category || "Other";
    categorySpending[cat] = (categorySpending[cat] || 0) + monthlyCost;
  });

  const [receipt, setReceipt] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);

  // Popular subscription templates
  const templates = [
    { name: "Netflix", cost: 649, cycle: "monthly" as const, category: "Entertainment" as const, icon: "🎬", color: "#E50914" },
    { name: "Spotify", cost: 119, cycle: "monthly" as const, category: "Entertainment" as const, icon: "🎵", color: "#1DB954" },
    { name: "Amazon Prime", cost: 1499, cycle: "yearly" as const, category: "Entertainment" as const, icon: "📦", color: "#FF9900" },
    { name: "YouTube Premium", cost: 129, cycle: "monthly" as const, category: "Entertainment" as const, icon: "▶️", color: "#FF0000" },
    { name: "Disney+ Hotstar", cost: 1499, cycle: "yearly" as const, category: "Entertainment" as const, icon: "🏰", color: "#0063E5" },
    { name: "Electricity Bill", cost: 2000, cycle: "monthly" as const, category: "Utilities" as const, icon: "⚡", color: "#FFC107" },
    { name: "Internet", cost: 799, cycle: "monthly" as const, category: "Utilities" as const, icon: "🌐", color: "#2196F3" },
    { name: "Gym Membership", cost: 1500, cycle: "monthly" as const, category: "Health" as const, icon: "💪", color: "#4CAF50" },
  ];

  const handleTemplateSelect = (template: typeof templates[0]) => {
    setName(template.name);
    setCost(template.cost.toString());
    setCycle(template.cycle);
    setCategory(template.category);
    setShowTemplates(false);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingSub(null);
    setName("");
    setCost("");
    setCycle("monthly");
    setCategory("Other");
    setDate("");
    setSharedBy(["You"]);
    setPaidBy("You");
    setCurrency("INR");
    setReceipt("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sub: Subscription) => {
    setEditingSub(sub);
    setName(sub.name);
    setCost(sub.cost.toString());
    setCycle(sub.cycle || "monthly");
    setCategory(sub.category || "Other");
    setDate(sub.date);
    setSharedBy(sub.sharedBy);
    setPaidBy(sub.paidBy || "You");
    setCurrency(sub.currency || "INR");
    setReceipt(sub.receipt || "");
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        alert("File too large. Please select an image under 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceipt(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = () => {
    if (editingSub) {
      if (confirm("Are you sure you want to delete this subscription?")) {
        deleteSubscription(editingSub.id);
        setIsModalOpen(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const costNum = parseFloat(cost);
    if (!name || isNaN(costNum) || !date) return;

    if (editingSub) {
      updateSubscription(editingSub.id, { name, cost: costNum, cycle, category, date, sharedBy, paidBy, currency, receipt });
    } else {
      addSubscription({
        name,
        cost: costNum,
        cycle,
        category,
        date,
        icon: name.charAt(0).toUpperCase(),
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        sharedBy: sharedBy.length > 0 ? sharedBy : ["You"],
        paidBy,
        currency,
        receipt
      });
    }
    setIsModalOpen(false);
  };

  const handleBackup = async () => {
    if (!backupKey) {
      setBackupStatus("Please enter a backup key.");
      return;
    }
    setBackupStatus("Backing up...");

    const data = {
      subscriptions,
      roommates,
      paidStatus,
      history
    };

    const { error } = await supabase
      .from('backups')
      .upsert({ backup_key: backupKey, data: data }, { onConflict: 'backup_key' });

    if (error) {
      console.error(error);
      setBackupStatus("Backup failed: " + error.message);
    } else {
      setBackupStatus("Backup successful! ✅");
    }
  };

  const handleRestore = async () => {
    if (!backupKey) {
      setBackupStatus("Please enter a backup key.");
      return;
    }
    setBackupStatus("Restoring...");

    const { data, error } = await supabase
      .from('backups')
      .select('data')
      .eq('backup_key', backupKey)
      .single();

    if (error) {
      console.error(error);
      setBackupStatus("Restore failed: " + error.message);
    } else if (data) {
      const { subscriptions, roommates, paidStatus, history } = data.data;
      restoreData(subscriptions, roommates, paidStatus, history);
      setBackupStatus("Restore successful! ✅");
      setTimeout(() => setIsBackupModalOpen(false), 1500);
    } else {
      setBackupStatus("No backup found for this key.");
    }
  };

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (showSplash) {
    return <Splash onFinish={handleSplashFinish} />;
  }

  if (!user) return null;

  return (
    <main className="container animate-fade-in" style={{ position: "relative" }}>
      {showDemo && <DemoTour onClose={() => setShowDemo(false)} />}
      {/* Header Section */}
      <header style={{ marginBottom: "40px", paddingTop: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "10px" }}>
          <h1 className="text-gradient" style={{ fontSize: "2rem", margin: 0 }}>
            My Subscriptions
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: "15px", position: "relative" }}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "none",
                padding: "10px",
                borderRadius: "50%",
                cursor: "pointer",
                color: "var(--foreground)",
                fontSize: "1.2rem",
                width: "40px",
                height: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              ☰
            </button>

            {isMenuOpen && (
              <div className="glass-card" style={{
                position: "absolute",
                top: "100%",
                right: 0,
                marginTop: "10px",
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                zIndex: 100,
                minWidth: "200px",
                boxShadow: "0 4px 30px rgba(0, 0, 0, 0.5)",
                background: theme === "dark" ? "rgba(15, 12, 41, 0.95)" : "rgba(255, 255, 255, 0.95)"
              }}>
                <Link href="/calendar" className="menu-item" style={{ textDecoration: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "5px" }}>
                  <span>📅</span> Calendar
                </Link>
                <Link href="/settlement" className="menu-item" style={{ textDecoration: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "5px" }}>
                  <span>🤝</span> Settlement
                </Link>
                <Link href="/analytics" className="menu-item" style={{ textDecoration: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "5px" }}>
                  <span>📈</span> Analytics
                </Link>
                <Link href="/history" className="menu-item" style={{ textDecoration: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "5px" }}>
                  <span>🕒</span> History
                </Link>
                <button onClick={() => { setIsBackupModalOpen(true); setIsMenuOpen(false); }} className="menu-item" style={{ background: "none", border: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "5px", cursor: "pointer", textAlign: "left", fontSize: "1rem" }}>
                  <span>☁️</span> Backup/Restore
                </button>
                <button onClick={toggleTheme} className="menu-item" style={{ background: "none", border: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "5px", cursor: "pointer", textAlign: "left", fontSize: "1rem" }}>
                  <span>{theme === "dark" ? "☀️" : "🌙"}</span> Toggle Theme
                </button>
                <button onClick={() => { checkReminders(); alert("Reminders checked!"); setIsMenuOpen(false); }} className="menu-item" style={{ background: "none", border: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "8px", borderRadius: "5px", cursor: "pointer", textAlign: "left", fontSize: "1rem" }}>
                  <span>🔔</span> Check Reminders
                </button>

                <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", margin: "5px 0" }}></div>

                <button onClick={async () => { await signOut(); router.push("/login"); }} style={{ background: "var(--input-bg)", border: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "10px", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", textAlign: "left", fontSize: "0.8rem", width: "100%" }}>
                  <span>🚪</span> Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Greeting Section */}
        <div style={{ marginTop: "20px", marginBottom: "20px" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "600", color: "var(--foreground)" }}>
            Hi, {user.user_metadata?.full_name || user.email?.split('@')[0]} 👋
          </h2>
        </div>
      </header>
      {/* Quick Stats Dashboard */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginBottom: "30px" }}>
        {/* Total Monthly */}
        <div className="glass-card" style={{ padding: "20px" }}>
          <p style={{ color: "var(--foreground-muted)", fontSize: "0.8rem", marginBottom: "5px" }}>💰 Total Monthly</p>
          <h3 style={{ fontSize: "1.8rem", fontWeight: "bold", margin: 0 }}>₹{totalCost.toFixed(2)}</h3>
        </div>

        {/* Most Expensive */}
        <div className="glass-card" style={{ padding: "20px" }}>
          <p style={{ color: "var(--foreground-muted)", fontSize: "0.8rem", marginBottom: "5px" }}>💸 Most Expensive</p>
          <h3 style={{ fontSize: "1.8rem", fontWeight: "bold", margin: 0 }}>
            {subscriptions.length > 0 ? `₹${Math.max(...subscriptions.map(s => s.cost))}` : "₹0"}
          </h3>
        </div>

        {/* Upcoming Renewals */}
        <div className="glass-card" style={{ padding: "20px" }}>
          <p style={{ color: "var(--foreground-muted)", fontSize: "0.8rem", marginBottom: "5px" }}>📅 Due This Week</p>
          <h3 style={{ fontSize: "1.8rem", fontWeight: "bold", margin: 0 }}>
            {subscriptions.filter(sub => {
              const daysUntil = Math.ceil((new Date(sub.date).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
              return daysUntil >= 0 && daysUntil <= 7;
            }).length}
          </h3>
        </div>

        {/* Active Subscriptions */}
        <div className="glass-card" style={{ padding: "20px" }}>
          <p style={{ color: "var(--foreground-muted)", fontSize: "0.8rem", marginBottom: "5px" }}>📊 Active Subs</p>
          <h3 style={{ fontSize: "1.8rem", fontWeight: "bold", margin: 0 }}>{subscriptions.length}</h3>
        </div>
      </div>


      {/* Spending Breakdown */}
      <section style={{ marginBottom: "30px", overflowX: "auto", paddingBottom: "10px" }}>
        <div style={{ display: "flex", gap: "10px" }}>
          {Object.entries(categorySpending).map(([cat, amount]) => (
            <div key={cat} className="glass-card" style={{ padding: "10px 15px", minWidth: "120px" }}>
              <div style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>{cat}</div>
              <div style={{ fontWeight: "bold" }}>₹{amount.toFixed(0)}</div>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.1)", marginTop: "5px", borderRadius: "2px" }}>
                <div style={{
                  height: "100%",
                  width: `${(amount / totalCost) * 100}%`,
                  background: "var(--accent)",
                  borderRadius: "2px"
                }} />
              </div>
            </div>
          ))}
        </div>
      </section >

      {/* Action Buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "15px", marginBottom: "30px" }}>
        <button onClick={handleOpenAdd} className="glass-card" style={{ border: "1px solid var(--primary)", cursor: "pointer", textAlign: "center", color: "var(--foreground)" }}>
          <span style={{ display: "block", fontSize: "1.5rem", marginBottom: "5px" }}>➕</span>
          Add New
        </button>
        <button onClick={() => setShowTemplates(true)} className="glass-card" style={{ border: "1px solid var(--success)", cursor: "pointer", textAlign: "center", color: "var(--foreground)" }}>
          <span style={{ display: "block", fontSize: "1.5rem", marginBottom: "5px" }}>⚡</span>
          Templates
        </button>
        <Link href="/split" className="glass-card" style={{ border: "1px solid var(--accent)", cursor: "pointer", textAlign: "center", display: "block" }}>
          <span style={{ display: "block", fontSize: "1.5rem", marginBottom: "5px" }}>💸</span>
          Split Cost
        </Link>
      </div>

      {/* Templates Modal */}
      {showTemplates && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
        }}>
          <div className="glass-card" style={{ width: "90%", maxWidth: "600px", background: "var(--background)", maxHeight: "80vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2>Quick Add Templates</h2>
              <button onClick={() => setShowTemplates(false)} style={{ background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "var(--foreground)" }}>✕</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "15px" }}>
              {templates.map((template) => (
                <button
                  key={template.name}
                  onClick={() => handleTemplateSelect(template)}
                  className="glass-card"
                  style={{
                    padding: "15px",
                    cursor: "pointer",
                    textAlign: "center",
                    border: `1px solid ${template.color}`,
                    transition: "transform 0.2s"
                  }}
                >
                  <div style={{ fontSize: "2rem", marginBottom: "8px" }}>{template.icon}</div>
                  <div style={{ fontSize: "0.9rem", fontWeight: "600", marginBottom: "5px" }}>{template.name}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>₹{template.cost}/{template.cycle === "monthly" ? "mo" : "yr"}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      < div style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search subscriptions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          style={{ padding: "10px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
        >
          <option value="All">All Categories</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Utilities">Utilities</option>
          <option value="Health">Health</option>
          <option value="Food">Food</option>
          <option value="Other">Other</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "name" | "cost" | "date")}
          style={{ padding: "10px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
        >
          <option value="date">Sort by Date</option>
          <option value="name">Sort by Name</option>
          <option value="cost">Sort by Cost</option>
        </select>
      </div >

      {/* Subscriptions List */}
      < section >
        <h3 style={{ marginBottom: "20px", color: "var(--foreground-muted)" }}>Upcoming Renewals</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          {filteredSubscriptions.map((sub) => (
            <div
              key={sub.id}
              onClick={() => handleOpenEdit(sub)}
              className="glass-card"
              style={{ display: "flex", alignItems: "center", padding: "15px", cursor: "pointer" }}
            >
              <div style={{
                width: "45px",
                height: "45px",
                borderRadius: "12px",
                background: sub.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginRight: "15px",
                fontWeight: "bold",
                fontSize: "1.2rem",
                color: "white"
              }}>
                {sub.icon}
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: "1.1rem" }}>{sub.name}</h4>
                <p style={{ fontSize: "0.8rem", color: "var(--foreground-muted)" }}>
                  {sub.date} • {sub.cycle} • {sub.category}
                </p>
                {sub.receipt && (
                  <a
                    href={sub.receipt}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ fontSize: "0.8rem", color: "var(--accent)", display: "block", marginTop: "5px", textDecoration: "none" }}
                  >
                    📄 View Receipt
                  </a>
                )}
              </div>
              <div style={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                ₹{sub.cost.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </section >

      {/* Add/Edit Modal */}
      {
        isModalOpen && (
          <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
          }}>
            <div className="glass-card" style={{ width: "90%", maxWidth: "400px", background: "var(--background)" }}>
              <h2 style={{ marginBottom: "20px" }}>{editingSub ? "Edit Subscription" : "Add Subscription"}</h2>
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <input
                  type="text"
                  placeholder="Name (e.g. Netflix)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                  required
                />
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <input
                    type="number"
                    placeholder="Cost"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    style={{ flex: 2, padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                    required
                  />

                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>

                  <select
                    value={cycle}
                    onChange={(e) => setCycle(e.target.value as any)}
                    style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  style={{ padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                >
                  <option value="Entertainment">Entertainment</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Health">Health</option>
                  <option value="Food">Food</option>
                  <option value="Other">Other</option>
                </select>

                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  style={{ padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                  required
                />

                {/* Paid By Selection */}
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: "var(--foreground-muted)", fontSize: "0.9rem" }}>Paid By:</label>
                  <select
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value)}
                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)" }}
                  >
                    {roommates.map((roommate) => (
                      <option key={roommate.name} value={roommate.name}>{roommate.name}</option>
                    ))}
                  </select>
                </div>

                {/* Roommate Selection */}
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: "var(--foreground-muted)", fontSize: "0.9rem" }}>Shared By:</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {roommates.map((roommate) => {
                      const isSelected = sharedBy.includes(roommate.name);
                      return (
                        <button
                          key={roommate.name}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSharedBy(sharedBy.filter(n => n !== roommate.name));
                            } else {
                              setSharedBy([...sharedBy, roommate.name]);
                            }
                          }}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "20px",
                            border: isSelected ? `1px solid ${roommate.color}` : "1px solid var(--glass-border)",
                            background: isSelected ? `rgba(${parseInt(roommate.color.slice(1, 3), 16)}, ${parseInt(roommate.color.slice(3, 5), 16)}, ${parseInt(roommate.color.slice(5, 7), 16)}, 0.2)` : "transparent",
                            color: isSelected ? "#ffffff" : "var(--foreground)",
                            cursor: "pointer",
                            fontSize: "0.85rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "5px"
                          }}
                        >
                          <span>{roommate.avatar}</span>
                          {roommate.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Receipt Upload */}
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: "var(--foreground-muted)", fontSize: "0.9rem" }}>Receipt / Bill (Image):</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ fontSize: "0.9rem", color: "var(--foreground-muted)" }}
                  />
                  {receipt && <p style={{ fontSize: "0.8rem", color: "var(--accent)", marginTop: "5px" }}>Receipt attached ✅</p>}
                </div>

                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                  {editingSub && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      style={{ flex: 1, padding: "12px", borderRadius: "8px", background: "rgba(255, 77, 77, 0.2)", color: "#ff4d4d", cursor: "pointer", border: "1px solid #ff4d4d" }}
                    >
                      Delete
                    </button>
                  )}
                  <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "none", background: "var(--input-bg)", color: "var(--foreground)", cursor: "pointer" }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {/* Backup/Restore Modal */}
      {
        isBackupModalOpen && (
          <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.8)", backdropFilter: "blur(5px)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
          }}>
            <div className="glass-card" style={{ width: "90%", maxWidth: "400px", background: "#1a1a2e" }}>
              <h2 style={{ marginBottom: "20px" }}>Backup & Restore</h2>
              <p style={{ color: "var(--foreground-muted)", marginBottom: "15px", fontSize: "0.9rem" }}>
                Enter a unique key (e.g., your username) to save or load your data.
              </p>

              <input
                type="text"
                placeholder="Enter Backup Key"
                value={backupKey}
                onChange={(e) => setBackupKey(e.target.value)}
                style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "none", background: "rgba(255,255,255,0.1)", color: "white", marginBottom: "15px" }}
              />

              {backupStatus && (
                <p style={{ marginBottom: "15px", color: backupStatus.includes("✅") ? "var(--accent)" : "#ff4d4d" }}>
                  {backupStatus}
                </p>
              )}

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={handleBackup}
                  className="btn-primary"
                  style={{ flex: 1 }}
                >
                  Backup ☁️
                </button>
                <button
                  onClick={handleRestore}
                  style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "1px solid var(--primary)", background: "transparent", color: "white", cursor: "pointer" }}
                >
                  Restore 📥
                </button>
              </div>

              <button
                onClick={() => setIsBackupModalOpen(false)}
                style={{ width: "100%", marginTop: "15px", padding: "10px", background: "transparent", border: "none", color: "var(--foreground-muted)", cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          </div>
        )
      }
    </main >
  );
}
