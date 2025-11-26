import React from 'react';

export default function DemoTour({ onClose }: { onClose: () => void }) {
    return (
        <div className="demo-overlay">
            <div className="demo-card">
                <h2 style={{ marginBottom: "15px", fontSize: "2rem" }}>Welcome to SubSplitter! 🎉</h2>
                <p style={{ marginBottom: "20px", lineHeight: "1.6" }}>
                    It looks like you're new here. Let's get you started!
                </p>
                <div style={{ textAlign: "left", marginBottom: "20px" }}>
                    <p>1. ➕ <strong>Add Subscription</strong>: Click the big "+" button to track your first bill.</p>
                    <p>2. 👥 <strong>Roommates</strong>: Add friends in the "Split Costs" section to share expenses.</p>
                    <p>3. 📊 <strong>Analytics</strong>: Check the chart icon to see your spending breakdown.</p>
                </div>
                <button
                    onClick={onClose}
                    className="btn-primary"
                    style={{ width: "100%", padding: "12px", fontSize: "1.1rem" }}
                >
                    Got it! Let's Go 🚀
                </button>
            </div>
        </div>
    );
}
