import { useEffect, useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import CheckoutForm from '../components/CheckoutForm.jsx'
import CheckoutLink from '../components/CheckoutLink.jsx'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
const API_URL = import.meta.env.VITE_API_URL

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState(null)

  useEffect(() => {
    // Create a PaymentIntent on page load (e.g., $19.99 AUD)
    fetch(`${API_URL}/api/payments/create-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Optional idempotency key if you refresh a lot during dev:
        'Idempotency-Key': crypto.randomUUID()
      },
      body: JSON.stringify({
        amount: 1999,
        currency: 'aud',
        metadata: { orderId: 'ORD-LOCAL-1001' }
      })
    })
      .then(r => r.json())
      .then(data => setClientSecret(data.clientSecret))
      .catch(console.error)
  }, [])

  if (!clientSecret) return <p>Preparing checkout…</p>

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: { theme: 'stripe' }
      }}
    >
      <CheckoutForm />
      <CheckoutLink />
    </Elements>
  )
}