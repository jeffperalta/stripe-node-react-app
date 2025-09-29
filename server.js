require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors({ origin: process.env.STRIPE_CALLBACK_URL }))

const webhookPath = '/api/stripe/webhook';
app.post(
  webhookPath, 
  express.raw({type: 'application/json'}), 
  async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;
    
    try {
      event = stripe.webhooks.constructEvent(
        req.body, sig, process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (error) {
      return res.status(400).send(`Webhook Error: ${error.message}`);
    }
    
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        console.log('PaymentIntent was successful!');
        console.log('PaymentIntent succeeded!');
        console.log(paymentIntent);
        //TODO: Update the order status in the database
        break;
      }
        
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        console.log('PaymentIntent failed!');
        console.log(paymentIntent);
        //TODO: Notify the user that the payment failed
        break;
      }
      
      case 'checkout.session.completed': {
        const checkoutSession = event.data.object;
        console.log('CheckoutSession was completed!');
        console.log(checkoutSession);
        //TODO: Fulfill the order
        break;
      }

      default: {
        console.log(`Unhandled event type ${event.type}`);
        break;
      }
    }
    
    res.sendStatus(200);
  }
);

app.use(express.json());


/**
 * Create a PaymentIntent (custom UI flow)
 * Client sends amount (in the smallest currency unit) & currency.
 * We enable automatic payment methods to let Stripe pick compatible methods.
 */
app.post('/api/payments/create-intent', async (req, res) => {
  try {
    const { amount, currency = 'aud', metadata = {}} = req.body;

    const idempotencyKey = req.get('Idempotency-Key');

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      metadata,
      automatic_payment_methods: {
        enabled: true,
      },
    },
    {
      idempotencyKey,
    }
  );

    console.log(`PaymentIntent created: ${paymentIntent}`);
    
    res.json({ clientSecret: paymentIntent.client_secret, id: paymentIntent.id });
  }
  catch (error) {
    res.status(400).json({ error: { message: error.message } });
  }
});

/**
 * Stripe Checkout (Stripe-hosted page)
 */
app.post('/api/checkout/create-session', async (req, res) => {
  try {
    const { amount, currency = 'aud', quantity = 1} = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency, 
          product_data: {name: 'Test Product'}, 
          unit_amount: amount
        }, 
        quantity
      }],
      mode: 'payment',
      success_url: `${process.env.STRIPE_CALLBACK_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.STRIPE_CALLBACK_URL}/cancel`,
    });

    res.json({ url: session.url, id: session.id });
  }
  catch (error) {
    res.status(400).json({ error: { message: error.message } });
  }
});

/**
 * (Test-only) Create + confirm on server using a test PM. 
 * Simulate success without the frontend.
 */
app.post('/api/payments/confirm-test', async (req, res) => {
  try {
    const { amount, currency = 'aud' } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      payment_method: 'pm_card_visa', // test payment method
      confirm: true,                  // confirm immediately
      payment_method_types: ['card'],
      automatic_payment_methods: { enabled: false }, // explicit PM used
    });

    res.json({ status: paymentIntent.status, id: paymentIntent.id });
  } catch (error) {
    res.status(400).json({ error: { message: error.message } });
  }
});


app.get('/health', (_, res) => {
  res.json({ status: 'ok' });
});

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});