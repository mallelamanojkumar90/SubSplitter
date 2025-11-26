"use client";

import { supabase } from "@/lib/supabase";

export async function sendReminderEmail(
    email: string,
    subscriptionName: string,
    daysUntilRenewal: number,
    cost: number,
    currency: string
) {
    try {
        const { data, error } = await supabase.functions.invoke('send-reminder', {
            body: {
                email,
                subscriptionName,
                daysUntilRenewal,
                cost,
                currency
            }
        });

        if (error) {
            console.error('Error sending reminder:', error);
            return { success: false, error };
        }

        console.log('Reminder sent successfully:', data);
        return { success: true, data };
    } catch (error) {
        console.error('Failed to send reminder:', error);
        return { success: false, error };
    }
}

// Check all subscriptions and send reminders for those due in 3 days
export async function checkAndSendReminders(subscriptions: any[], userEmail: string) {
    const today = new Date();
    const reminders = [];

    for (const sub of subscriptions) {
        const renewalDate = new Date(sub.date);
        const timeDiff = renewalDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

        // Send reminder 3 days before renewal
        if (daysDiff === 3) {
            const result = await sendReminderEmail(
                userEmail,
                sub.name,
                daysDiff,
                sub.cost,
                sub.currency || 'INR'
            );
            reminders.push({ subscription: sub.name, result });
        }
    }

    return reminders;
}
