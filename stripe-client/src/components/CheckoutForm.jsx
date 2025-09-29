import { useState } from 'react'
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js'

export default function CheckoutForm() {
  const stripe = useStripe()
  const elements = useElements()
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)

    if (!stripe || !elements) return

    setLoading(true)
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // After 3DS or redirect, Stripe returns here:
        return_url: `${window.location.origin}/success`
      }
    })

    if (error) {
      // Card errors, validation errors, etc.
      setMessage(error.message || 'Something went wrong')
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button
        disabled={!stripe || loading}
        style={{
          marginTop: 16, padding: '12px 16px',
          border: 'none', borderRadius: 8, cursor: 'pointer'
        }}
      >
        {loading ? 'Processing…' : 'Pay $19.99'}
      </button>

      {message && <div style={{ marginTop: 12, color: 'crimson' }}>{message}</div>}
    </form>
  )
}