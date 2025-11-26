import React, { useEffect, useState } from 'react';

export default function Splash({ onFinish }: { onFinish: () => void }) {
    const [show, setShow] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShow(false);
            setTimeout(onFinish, 500); // Wait for fade out
        }, 3000); // Show for 3 seconds

        return () => clearTimeout(timer);
    }, [onFinish]);

    if (!show) return null;

    return (
        <div className="splash-container" style={{ opacity: show ? 1 : 0, transition: "opacity 0.5s ease" }}>
            <div className="splash-logo">💎</div>
            <div className="splash-text">SubSplitter</div>
        </div>
    );
}
