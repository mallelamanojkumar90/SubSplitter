import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createHmac } from "node:crypto";

const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')!;

Deno.serve(async (req: Request) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return new Response(
                JSON.stringify({ error: 'Missing required fields' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Verify signature
        const text = `${razorpay_order_id}|${razorpay_payment_id}`;
        const generated_signature = createHmac('sha256', RAZORPAY_KEY_SECRET)
            .update(text)
            .digest('hex');

        if (generated_signature === razorpay_signature) {
            // Payment is valid
            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'Payment verified successfully',
                    paymentId: razorpay_payment_id
                }),
                { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
        } else {
            // Invalid signature
            return new Response(
                JSON.stringify({ error: 'Invalid payment signature' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

    } catch (error) {
        console.error('Error verifying payment:', error);
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
});
