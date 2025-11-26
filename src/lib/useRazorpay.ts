"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

declare global {
    interface Window {
        Razorpay: any;
    }
}

export interface PaymentDetails {
    amount: number;
    currency: string;
    subscriptionName: string;
    roommateEmail: string;
    roommateName: string;
}

export function useRazorpay() {
    const [loading, setLoading] = useState(false);

    const initializePayment = async (details: PaymentDetails) => {
        setLoading(true);

        try {
            // Create order on backend (you'd need a Supabase Edge Function for this)
            const { data: orderData, error } = await supabase.functions.invoke('create-payment-order', {
                body: {
                    amount: details.amount * 100, // Razorpay expects amount in paise
                    currency: details.currency,
                    receipt: `receipt_${Date.now()}`,
                    notes: {
                        subscriptionName: details.subscriptionName,
                        roommateName: details.roommateName
                    }
                }
            });

            if (error) throw error;

            // Initialize Razorpay
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Add to .env.local
                amount: details.amount * 100,
                currency: details.currency,
                name: "SubSplitter",
                description: `Payment for ${details.subscriptionName}`,
                order_id: orderData.orderId,
                prefill: {
                    email: details.roommateEmail,
                    name: details.roommateName,
                },
                theme: {
                    color: "#ff00cc",
                },
                handler: async function (response: any) {
                    // Payment successful
                    console.log("Payment successful:", response);

                    // Verify payment on backend
                    const { data: verifyData, error: verifyError } = await supabase.functions.invoke('verify-payment', {
                        body: {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        }
                    });

                    if (verifyError) {
                        alert("Payment verification failed!");
                        return;
                    }

                    alert("Payment successful! ✅");
                    return { success: true, paymentId: response.razorpay_payment_id };
                },
                modal: {
                    ondismiss: function () {
                        setLoading(false);
                    }
                }
            };

            const razorpay = new window.Razorpay(options);
            razorpay.open();

        } catch (error) {
            console.error("Payment initialization failed:", error);
            alert("Failed to initialize payment. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return { initializePayment, loading };
}

// Load Razorpay script
export function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}
