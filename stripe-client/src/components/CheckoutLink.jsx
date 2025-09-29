const API_URL = import.meta.env.VITE_API_URL

export default function CheckoutLink() {
  const createSession = async () => {
    const res = await fetch(`${API_URL}/api/checkout/create-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 2999, currency: 'aud', quantity: 1 })
    }).then(r => r.json())

    if (res.url) window.location.href = res.url
  }

  return (
    <button onClick={createSession} style={{ marginTop: 24 }}>
      Pay via Stripe Checkout ($29.99)
    </button>
  )
}