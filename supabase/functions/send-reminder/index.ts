import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

Deno.serve(async (req: Request) => {
    try {
        const { email, subscriptionName, daysUntilRenewal, cost, currency } = await req.json();

        if (!email || !subscriptionName) {
            return new Response(
                JSON.stringify({ error: 'Missing required fields' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Send email using Resend API (free tier: 100 emails/day)
        const emailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${RESEND_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: 'SubSplitter <notifications@subsplitter.app>',
                to: [email],
                subject: `⏰ Reminder: ${subscriptionName} renews in ${daysUntilRenewal} days`,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: linear-gradient(135deg, #0f0c29, #302b63); color: white; border-radius: 10px;">
            <h1 style="color: #ff00cc; text-align: center;">SubSplitter Reminder</h1>
            <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h2 style="margin-top: 0;">Your subscription is renewing soon!</h2>
              <p style="font-size: 16px; line-height: 1.6;">
                <strong>${subscriptionName}</strong> will renew in <strong>${daysUntilRenewal} days</strong>.
              </p>
              <p style="font-size: 18px; color: #00ff88;">
                Amount: ${currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '₹'}${cost}
              </p>
            </div>
            <p style="text-align: center; color: rgba(255,255,255,0.7); font-size: 14px;">
              Manage your subscriptions at <a href="https://subsplitter.app" style="color: #00d2ff;">SubSplitter</a>
            </p>
          </div>
        `,
            }),
        });

        if (!emailResponse.ok) {
            const error = await emailResponse.json();
            console.error('Resend API error:', error);
            return new Response(
                JSON.stringify({ error: 'Failed to send email', details: error }),
                { status: 500, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const data = await emailResponse.json();

        return new Response(
            JSON.stringify({ success: true, messageId: data.id }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error) {
        console.error('Error:', error);
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
});
