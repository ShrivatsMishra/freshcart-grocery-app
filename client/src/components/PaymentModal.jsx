import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  ShieldCheck,
  CreditCard,
  QrCode,
  Smartphone,
  Building2,
  Banknote,
  Lock,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  MapPin,
  User,
  Phone,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react'
import { processPayment, placeOrder, validatePromoCode } from '../api/api.js'
import './PaymentModal.css'

export default function PaymentModal({
  isOpen,
  onClose,
  items = [],
  products = {},
  subtotal = 0,
  onSuccess,
}) {
  const freeThreshold = 499
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [promoError, setPromoError] = useState(null)
  const [applyingPromo, setApplyingPromo] = useState(false)

  const discount = appliedPromo?.discount || 0
  const deliveryFee = subtotal >= freeThreshold || appliedPromo?.freeDelivery ? 0 : 40
  const grandTotal = Math.max(1, Math.round(subtotal - discount + deliveryFee))

  const [method, setMethod] = useState('UPI') // 'UPI' | 'CARD' | 'NETBANKING' | 'COD'
  const [upiOption, setUpiOption] = useState('gpay') // 'gpay' | 'phonepe' | 'paytm' | 'custom' | 'qr'
  const [customUpi, setCustomUpi] = useState('')

  // Card state
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [cardName, setCardName] = useState('')

  // Net banking state
  const [selectedBank, setSelectedBank] = useState('HDFC')

  // Customer Delivery Details
  const [deliverySlot, setDeliverySlot] = useState('Express (20 mins)')
  const [customer, setCustomer] = useState({
    name: 'Aarav Sharma',
    phone: '+91 98765 43210',
    address: 'Flat 402, Lotus Residency, 12th Main, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
  })

  // Processing state
  const [processing, setProcessing] = useState(false)
  const [stepText, setStepText] = useState('')
  const [successOrder, setSuccessOrder] = useState(null)
  const [errorMsg, setErrorMsg] = useState(null)
  const [copiedUpi, setCopiedUpi] = useState(false)

  if (!isOpen) return null

  // Card input formatters
  const handleCardNumberChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16)
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ')
    setCardNumber(formatted)
  }

  const handleExpiryChange = (e) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (raw.length >= 2) {
      raw = raw.slice(0, 2) + '/' + raw.slice(2)
    }
    setCardExpiry(raw)
  }

  const handleCvvChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4)
    setCardCvv(raw)
  }

  const handleApplyPromo = async () => {
    if (!promoInput.trim() || applyingPromo) return
    setPromoError(null)
    setApplyingPromo(true)
    try {
      const res = await validatePromoCode(promoInput.trim(), subtotal)
      setAppliedPromo(res)
    } catch (err) {
      setAppliedPromo(null)
      setPromoError(err.message)
    } finally {
      setApplyingPromo(false)
    }
  }

  const validateCheckoutForm = () => {
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim()) {
      return 'Please complete your delivery name, mobile number, and address.'
    }
    if (!/^\d{6}$/.test(customer.pincode.trim())) {
      return 'Please enter a valid 6-digit Indian pincode (e.g. 560038).'
    }
    if (method === 'UPI' && upiOption !== 'qr') {
      if (!customUpi.trim() || !customUpi.includes('@')) {
        return 'Please enter a valid UPI ID (e.g. name@okhdfcbank) or click Auto Fill.'
      }
    }
    if (method === 'CARD') {
      const digits = cardNumber.replace(/\s/g, '')
      if (digits.length < 16) return 'Please enter a valid 16-digit card number.'
      const [mm, yy] = cardExpiry.split('/')
      if (!mm || !yy || Number(mm) < 1 || Number(mm) > 12 || yy.length < 2) {
        return 'Please enter a valid card expiry date (MM/YY).'
      }
      if (cardCvv.length < 3) return 'Please enter a valid 3 or 4 digit CVV.'
      if (!cardName.trim()) return 'Please enter the cardholder name.'
    }
    return null
  }

  // Handle final payment submission
  const handlePayNow = async (e) => {
    e.preventDefault()
    const validationError = validateCheckoutForm()
    if (validationError) {
      setErrorMsg(validationError)
      return
    }
    setErrorMsg(null)
    setProcessing(true)

    try {
      setStepText('Connecting to Secure Banking Gateway…')
      await new Promise((r) => setTimeout(r, 600))

      setStepText(
        method === 'COD'
          ? 'Confirming Pay on Delivery…'
          : method === 'UPI'
          ? 'Authorizing UPI payment request…'
          : method === 'CARD'
          ? 'Validating 3D Secure / RuPay OTP…'
          : 'Connecting to Net Banking server…'
      )

      // Process payment through backend API
      const paymentRes = await processPayment({
        amount: grandTotal,
        method,
        details: {
          upiId: method === 'UPI' ? (upiOption === 'custom' ? customUpi : `${upiOption}@freshcart`) : null,
          bank: method === 'NETBANKING' ? selectedBank : null,
          cardLast4: method === 'CARD' ? cardNumber.replace(/\s/g, '').slice(-4) || '8892' : null,
        },
      })

      setStepText('Finalizing order & reserving fresh stock…')
      await new Promise((r) => setTimeout(r, 500))

      // Place order in backend
      const order = await placeOrder({
        paymentMethod: method,
        paymentStatus: paymentRes.status,
        transactionId: paymentRes.transactionId,
        customer,
        promoCode: appliedPromo?.code || null,
        deliverySlot,
      })

      setSuccessOrder(order)
      setProcessing(false)

      if (onSuccess) {
        onSuccess(order)
      }
    } catch (err) {
      console.error(err)
      setErrorMsg(err.message || 'Payment could not be completed. Please try again.')
      setProcessing(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="payment-modal-overlay" onClick={!processing ? onClose : undefined}>
        <motion.div
          className="payment-modal-container"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 24 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {/* Header */}
          <div className="payment-modal-header">
            <div className="gateway-branding">
              <div className="gateway-logo-badge">
                <Lock size={15} className="lock-icon" />
              </div>
              <div>
                <h3 className="gateway-title">FreshCart Secure Checkout</h3>
                <span className="gateway-badge">
                  <ShieldCheck size={12} /> 256-Bit SSL Encrypted
                </span>
              </div>
            </div>

            {!processing && !successOrder && (
              <button className="payment-close-btn" onClick={onClose} title="Cancel Payment">
                <X size={18} />
              </button>
            )}
          </div>

          {/* Success Screen */}
          {successOrder ? (
            <div className="payment-success-view">
              <motion.div
                className="success-tick-circle"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 15, stiffness: 220 }}
              >
                <CheckCircle2 size={54} className="tick-icon" />
              </motion.div>

              <h2 className="success-heading">Payment Confirmed!</h2>
              <p className="success-subtext">
                Your fresh grocery order has been successfully scheduled for delivery.
              </p>

              <div className="success-receipt-card">
                <div className="receipt-row">
                  <span>Order Reference</span>
                  <strong>#{successOrder.id.slice(0, 8).toUpperCase()}</strong>
                </div>
                <div className="receipt-row">
                  <span>Transaction ID</span>
                  <span className="receipt-code">{successOrder.payment?.transactionId}</span>
                </div>
                <div className="receipt-row">
                  <span>Payment Method</span>
                  <strong>{successOrder.payment?.method} ({successOrder.payment?.status === 'pending_cod' ? 'Pay on Delivery' : 'Instant Paid'})</strong>
                </div>
                <div className="receipt-row">
                  <span>Delivery To</span>
                  <span>{customer.name}, {customer.city} - {customer.pincode}</span>
                </div>
                <div className="receipt-divider" />
                <div className="receipt-row total">
                  <span>Amount Paid</span>
                  <span className="receipt-amount">₹{successOrder.total}</span>
                </div>
              </div>

              <div className="success-actions">
                <button
                  className="view-orders-btn"
                  onClick={() => {
                    onClose()
                    window.location.href = '/orders'
                  }}
                >
                  View Order History <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : processing ? (
            /* Loading / Processing Screen */
            <div className="payment-processing-view">
              <div className="processing-spinner-wrap">
                <div className="processing-spinner" />
                <Lock size={22} className="processing-lock" />
              </div>
              <h3 className="processing-status-text">{stepText}</h3>
              <p className="processing-warning">
                Please do not close or refresh this window. Connecting with banking servers…
              </p>
              <div className="processing-amount-tag">₹{grandTotal}</div>
            </div>
          ) : (
            /* Main Checkout Body */
            <div className="payment-modal-body">
              {/* Left Column: Delivery Address & Payment Method Selector */}
              <div className="payment-methods-pane">
                {/* Delivery Address Pill */}
                <div className="delivery-summary-card">
                  <div className="delivery-card-header">
                    <span className="card-label">
                      <MapPin size={13} /> Deliver To
                    </span>
                    <span className="delivery-speed-pill">⚡ 30 Mins Express</span>
                  </div>
                  <div className="delivery-inputs-grid">
                    <div className="delivery-input-wrap">
                      <User size={13} className="input-icon" />
                      <input
                        type="text"
                        value={customer.name}
                        onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                        placeholder="Your Full Name"
                        className="customer-input"
                      />
                    </div>
                    <div className="delivery-input-wrap">
                      <Phone size={13} className="input-icon" />
                      <input
                        type="text"
                        value={customer.phone}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                        placeholder="Mobile Number"
                        className="customer-input"
                      />
                    </div>
                  </div>
                  <div className="delivery-address-row">
                    <input
                      type="text"
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      placeholder="Delivery Address, Flat, Building, Street"
                      className="customer-input address-input"
                    />
                    <input
                      type="text"
                      value={customer.pincode}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                        })
                      }
                      placeholder="Pincode"
                      className="customer-input pincode-input"
                      maxLength={6}
                    />
                  </div>
                  <div className="delivery-slots-row">
                    {['Express (20 mins)', 'Morning (7–9 AM)', 'Evening (6–8 PM)'].map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`slot-pill${deliverySlot === slot ? ' active' : ''}`}
                        onClick={() => setDeliverySlot(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Method Navigation Tabs */}
                <div className="payment-nav-tabs">
                  <button
                    className={`nav-tab${method === 'UPI' ? ' active' : ''}`}
                    onClick={() => setMethod('UPI')}
                  >
                    <Smartphone size={16} />
                    <span>UPI</span>
                  </button>
                  <button
                    className={`nav-tab${method === 'CARD' ? ' active' : ''}`}
                    onClick={() => setMethod('CARD')}
                  >
                    <CreditCard size={16} />
                    <span>Cards</span>
                  </button>
                  <button
                    className={`nav-tab${method === 'NETBANKING' ? ' active' : ''}`}
                    onClick={() => setMethod('NETBANKING')}
                  >
                    <Building2 size={16} />
                    <span>Net Banking</span>
                  </button>
                  <button
                    className={`nav-tab${method === 'COD' ? ' active' : ''}`}
                    onClick={() => setMethod('COD')}
                  >
                    <Banknote size={16} />
                    <span>Cash on Delivery</span>
                  </button>
                </div>

                {/* Tab 1: UPI Options */}
                {method === 'UPI' && (
                  <div className="method-content-panel">
                    <div className="upi-apps-row">
                      <button
                        type="button"
                        className={`upi-app-btn${upiOption === 'gpay' ? ' selected' : ''}`}
                        onClick={() => setUpiOption('gpay')}
                      >
                        <span className="upi-app-icon">🟢</span>
                        <span>Google Pay</span>
                      </button>
                      <button
                        type="button"
                        className={`upi-app-btn${upiOption === 'phonepe' ? ' selected' : ''}`}
                        onClick={() => setUpiOption('phonepe')}
                      >
                        <span className="upi-app-icon">🟣</span>
                        <span>PhonePe</span>
                      </button>
                      <button
                        type="button"
                        className={`upi-app-btn${upiOption === 'paytm' ? ' selected' : ''}`}
                        onClick={() => setUpiOption('paytm')}
                      >
                        <span className="upi-app-icon">🔵</span>
                        <span>Paytm</span>
                      </button>
                      <button
                        type="button"
                        className={`upi-app-btn${upiOption === 'qr' ? ' selected' : ''}`}
                        onClick={() => setUpiOption('qr')}
                      >
                        <QrCode size={16} />
                        <span>Scan QR</span>
                      </button>
                    </div>

                    {upiOption === 'qr' ? (
                      <div className="upi-qr-box">
                        <div className="qr-visual">
                          <QrCode size={120} className="qr-svg" />
                          <div className="qr-scan-badge">Scan with any UPI App</div>
                        </div>
                        <div className="qr-details">
                          <p>Scan & pay <strong>₹{grandTotal}</strong> using any UPI app (BHIM, GPay, PhonePe, Cred)</p>
                          <span className="upi-vpa-pill">freshcart@icici</span>
                        </div>
                      </div>
                    ) : (
                      <div className="upi-id-box">
                        <label className="input-label">Enter UPI ID / VPA</label>
                        <div className="upi-input-group">
                          <input
                            type="text"
                            placeholder={
                              upiOption === 'gpay'
                                ? 'mobilenumber@okhdfcbank'
                                : upiOption === 'phonepe'
                                ? 'mobilenumber@ybl'
                                : 'mobilenumber@paytm'
                            }
                            value={customUpi}
                            onChange={(e) => setCustomUpi(e.target.value)}
                            className="text-input"
                          />
                          <button
                            type="button"
                            className="upi-verify-tag"
                            onClick={() => {
                              if (!customUpi) setCustomUpi('customer@okhdfcbank')
                            }}
                          >
                            Auto Fill
                          </button>
                        </div>
                        <span className="input-help">A payment authorization request will be sent to your app.</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 2: Credit / Debit Card */}
                {method === 'CARD' && (
                  <div className="method-content-panel">
                    <div className="card-mock-preview">
                      <div className="card-preview-top">
                        <span className="card-chip">💳 Chip</span>
                        <span className="card-brand-badge">RuPay / Visa</span>
                      </div>
                      <div className="card-preview-number">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </div>
                      <div className="card-preview-bottom">
                        <div>
                          <div className="card-sub-label">CARD HOLDER</div>
                          <div className="card-name-val">{cardName || 'YOUR NAME'}</div>
                        </div>
                        <div>
                          <div className="card-sub-label">EXPIRES</div>
                          <div className="card-exp-val">{cardExpiry || 'MM/YY'}</div>
                        </div>
                      </div>
                    </div>

                    <div className="card-form-grid">
                      <div className="form-group full">
                        <label className="input-label">Card Number</label>
                        <input
                          type="text"
                          placeholder="4532 8920 1823 8892"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          className="text-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="input-label">Valid Thru</label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={handleExpiryChange}
                          className="text-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="input-label">CVV / CVC</label>
                        <input
                          type="password"
                          placeholder="123"
                          value={cardCvv}
                          onChange={handleCvvChange}
                          className="text-input"
                        />
                      </div>
                      <div className="form-group full">
                        <label className="input-label">Name on Card</label>
                        <input
                          type="text"
                          placeholder="Cardholder Name"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="text-input"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Net Banking */}
                {method === 'NETBANKING' && (
                  <div className="method-content-panel">
                    <label className="input-label">Select Bank</label>
                    <div className="banks-grid">
                      {[
                        { id: 'HDFC', name: 'HDFC Bank', icon: '🏛️' },
                        { id: 'ICICI', name: 'ICICI Bank', icon: '🏦' },
                        { id: 'SBI', name: 'State Bank of India', icon: '🏢' },
                        { id: 'AXIS', name: 'Axis Bank', icon: '🏛️' },
                        { id: 'KOTAK', name: 'Kotak Mahindra', icon: '🏦' },
                        { id: 'PNB', name: 'Punjab National Bank', icon: '🏢' },
                      ].map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          className={`bank-select-btn${selectedBank === bank.id ? ' selected' : ''}`}
                          onClick={() => setSelectedBank(bank.id)}
                        >
                          <span className="bank-icon">{bank.icon}</span>
                          <span className="bank-name">{bank.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 4: Cash on Delivery */}
                {method === 'COD' && (
                  <div className="method-content-panel">
                    <div className="cod-info-box">
                      <Banknote size={36} className="cod-icon" />
                      <div>
                        <h4>Pay on Delivery (Cash or UPI)</h4>
                        <p>
                          Keep cash handy or scan the delivery executive's dynamic QR code upon arrival.
                          No advance payment needed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="payment-error-alert">
                    <AlertCircle size={15} />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Order Summary & Pay Button */}
              <div className="payment-summary-pane">
                <h4 className="order-summary-title">Order Breakdown</h4>

                <div className="payment-items-scroll">
                  {items.map((item) => {
                    const prod = products[item.productId]
                    if (!prod) return null
                    return (
                      <div key={item.productId} className="payment-item-line">
                        <span className="item-title">
                          {prod.name} <span className="item-qty">×{item.quantity}</span>
                        </span>
                        <span className="item-price">₹{prod.price * item.quantity}</span>
                      </div>
                    )
                  })}
                </div>

                <div className="payment-summary-rows">
                  {/* Promo Code Box */}
                  <div className="promo-box">
                    <div className="promo-input-row">
                      <input
                        type="text"
                        placeholder="Promo code (FRESH10 / FREESHIP)"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        className="promo-input"
                        disabled={Boolean(appliedPromo)}
                      />
                      {appliedPromo ? (
                        <button
                          type="button"
                          className="promo-apply-btn remove"
                          onClick={() => {
                            setAppliedPromo(null)
                            setPromoInput('')
                            setPromoError(null)
                          }}
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="promo-apply-btn"
                          onClick={handleApplyPromo}
                          disabled={applyingPromo || !promoInput.trim()}
                        >
                          {applyingPromo ? '…' : 'Apply'}
                        </button>
                      )}
                    </div>
                    {promoError && <span className="promo-msg error">{promoError}</span>}
                    {appliedPromo && (
                      <span className="promo-msg success">
                        ✓ {appliedPromo.code} applied ({appliedPromo.label})
                      </span>
                    )}
                  </div>

                  <div className="summary-row">
                    <span>Items Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-row">
                      <span>Promo Discount ({appliedPromo?.code})</span>
                      <span className="free-text">-₹{discount}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Express Delivery</span>
                    <span>
                      {deliveryFee === 0 ? (
                        <span className="free-text">FREE</span>
                      ) : (
                        `₹${deliveryFee}`
                      )}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>Taxes & Handling</span>
                    <span className="free-text">₹0.00</span>
                  </div>

                  <div className="summary-hr" />

                  <div className="summary-row total">
                    <span>Total Payable</span>
                    <span className="grand-price">₹{grandTotal}</span>
                  </div>
                </div>

                {/* Pay Action Button */}
                <button
                  type="button"
                  className="gateway-pay-btn"
                  onClick={handlePayNow}
                >
                  <Lock size={16} />
                  <span>
                    {method === 'COD'
                      ? `Confirm Order • ₹${grandTotal}`
                      : `Pay ₹${grandTotal} Securely`}
                  </span>
                  <ArrowRight size={16} />
                </button>

                <div className="security-badges-footer">
                  <div className="badge-item">
                    <ShieldCheck size={13} className="badge-icon" />
                    <span>RBI 3DS Compliant</span>
                  </div>
                  <div className="badge-item">
                    <Lock size={13} className="badge-icon" />
                    <span>PCI-DSS Level 1</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
