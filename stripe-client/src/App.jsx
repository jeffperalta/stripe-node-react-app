import { Routes, Route, Link } from 'react-router-dom'
import Checkout from './pages/Checkout.jsx'
import Success from './pages/Success.jsx'
import Cancel from './pages/Cancel.jsx'

export default function App() {
  return (
    <div style={{ maxWidth: 560, margin: '40px', fontFamily: 'system-ui' }}>
      <h1>Stripe Demo</h1>
      <nav style={{ marginBottom: 16 }}>
        <Link to="/">Checkout</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Checkout />} />
        <Route path="/success" element={<Success />} />
        <Route path="/cancel" element={<Cancel />} />
      </Routes>
    </div>
  )
}