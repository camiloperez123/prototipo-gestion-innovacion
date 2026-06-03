import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { priceId, plan } = body;

    // Aquí iría el código real de Stripe:
    // const session = await stripe.checkout.sessions.create({ ... })
    // return NextResponse.json({ url: session.url })

    // Mock response:
    return NextResponse.json({ url: `/dashboard?upgrade=success&plan=${plan}` });
  } catch (error) {
    return NextResponse.json({ error: 'Error creating checkout session' }, { status: 500 });
  }
}
