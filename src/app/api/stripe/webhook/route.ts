import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    // Aquí iría el código real de Stripe Webhook:
    // const body = await request.text();
    // const signature = request.headers.get('stripe-signature');
    // const event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
    //
    // switch (event.type) {
    //   case 'checkout.session.completed':
    //     // Actualizar plan del usuario en BD
    //     break;
    // }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json({ error: 'Webhook error' }, { status: 400 });
  }
}
