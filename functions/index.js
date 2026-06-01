const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https')
const { onSchedule } = require('firebase-functions/v2/scheduler')
const { setGlobalOptions } = require('firebase-functions/v2')
const admin = require('firebase-admin')
const Stripe = require('stripe')

admin.initializeApp()
const db = admin.firestore()

setGlobalOptions({ region: 'asia-east1' })

const getStripe = () => Stripe(process.env.STRIPE_SECRET_KEY)

// Create Stripe Payment Intent
exports.createPaymentIntent = onCall({ cors: true }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', '請先登入')
  }

  const { items, shippingAddress, buyerEmail, buyerName } = request.data
  if (!items || items.length === 0) {
    throw new HttpsError('invalid-argument', '購物車是空的')
  }

  const stripe = getStripe()
  const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity * 100, 0) // in cents / NT$

  const paymentIntent = await stripe.paymentIntents.create({
    amount: totalAmount,
    currency: 'twd',
    automatic_payment_methods: { enabled: true },
    metadata: {
      buyerUid: request.auth.uid,
      buyerEmail,
      buyerName,
    },
  })

  // Create pending order record
  const orderRef = db.collection('orders').doc()
  await orderRef.set({
    buyerUid: request.auth.uid,
    buyerEmail,
    buyerName,
    items: items.map((i) => ({
      artworkId: i.id,
      title: i.title,
      price: i.price,
      quantity: i.quantity,
    })),
    subtotal: totalAmount / 100,
    total: totalAmount / 100,
    status: 'pending',
    stripePaymentIntentId: paymentIntent.id,
    shippingAddress,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  return { clientSecret: paymentIntent.client_secret, orderId: orderRef.id }
})

// Stripe Webhook — mark order as paid
exports.stripeWebhook = onRequest({ cors: false }, async (req, res) => {
  const stripe = getStripe()
  const sig = req.headers['stripe-signature']
  let event

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    res.status(400).send(`Webhook Error: ${err.message}`)
    return
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object
    const snapshot = await db.collection('orders')
      .where('stripePaymentIntentId', '==', paymentIntent.id)
      .limit(1)
      .get()

    if (!snapshot.empty) {
      await snapshot.docs[0].ref.update({
        status: 'paid',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })
    }
  }

  res.json({ received: true })
})

// Scheduled: generate monthly report on the 1st of each month at 01:00 Asia/Taipei
exports.generateMonthlyReport = onSchedule(
  { schedule: '0 1 1 * *', timeZone: 'Asia/Taipei' },
  async () => {
    const now = new Date()
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthKey = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`

    const snap = await db.collection('orders')
      .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(lastMonth))
      .where('createdAt', '<', admin.firestore.Timestamp.fromDate(monthEnd))
      .get()

    const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0)
    const totalOrders = orders.length
    const totalItems = orders.reduce((s, o) => s + o.items.reduce((ss, i) => ss + i.quantity, 0), 0)

    const artworkMap = {}
    orders.forEach((o) => {
      o.items.forEach((item) => {
        if (!artworkMap[item.artworkId]) {
          artworkMap[item.artworkId] = { artworkId: item.artworkId, title: item.title, revenue: 0, count: 0 }
        }
        artworkMap[item.artworkId].revenue += item.price * item.quantity
        artworkMap[item.artworkId].count += item.quantity
      })
    })
    const topArtworks = Object.values(artworkMap).sort((a, b) => b.revenue - a.revenue).slice(0, 10)

    const orderDetails = orders.map((o) => ({
      orderId: o.id,
      buyerName: o.buyerName,
      buyerEmail: o.buyerEmail,
      total: o.total,
      status: o.status,
      date: (o.createdAt.toDate()).toLocaleDateString('zh-TW'),
      items: o.items,
    }))

    await db.collection('monthlyReports').doc(monthKey).set({
      totalRevenue,
      totalOrders,
      totalItems,
      topArtworks,
      orderDetails,
      generatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })

    console.log(`Monthly report ${monthKey} generated: ${totalOrders} orders, NT$${totalRevenue}`)
  }
)
