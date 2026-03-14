import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import Stripe from 'stripe'
import { logger } from '../utils/logger'

const router = Router()
const prisma = new PrismaClient()

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''

// Stripe webhook
router.post('/stripe', async (req, res, next) => {
  try {
    const sig = req.headers['stripe-signature'] as string

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret)
    } catch (err: any) {
      logger.error(`Webhook signature verification failed: ${err.message}`)
      return res.status(400).send(`Webhook Error: ${err.message}`)
    }

    // Handle events
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.client_reference_id

        if (userId) {
          // Update user plan
          await prisma.user.update({
            where: { id: userId },
            data: { plan: 'pro' },
          })

          logger.info(`User upgraded to pro: ${userId}`)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Find user by Stripe customer ID
        const user = await prisma.user.findFirst({
          where: { stripeCustomerId: customerId },
        })

        if (user) {
          await prisma.user.update({
            where: { id: user.id },
            data: { plan: 'free' },
          })

          logger.info(`User downgraded to free: ${user.id}`)
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        logger.warn(`Payment failed for invoice: ${invoice.id}`)
        break
      }

      default:
        logger.info(`Unhandled event type: ${event.type}`)
    }

    res.json({ received: true })
  } catch (error) {
    next(error)
  }
})

// Job completion webhook (internal)
router.post('/job-complete', async (req, res, next) => {
  try {
    const { jobId, status, outputFiles, error } = req.body

    // Verify webhook secret
    const authHeader = req.headers.authorization
    if (authHeader !== `Bearer ${process.env.WEBHOOK_SECRET}`) {
      return res.status(401).json({ message: 'Unauthorized' })
    }

    // Update job status
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status,
        completedAt: status === 'completed' ? new Date() : undefined,
        error: error || undefined,
      },
    })

    // Link output files
    if (outputFiles && outputFiles.length > 0) {
      await prisma.file.updateMany({
        where: { id: { in: outputFiles } },
        data: { jobId },
      })
    }

    logger.info(`Job ${jobId} completed with status: ${status}`)

    res.json({ success: true })
  } catch (error) {
    next(error)
  }
})

export { router as webhookRouter }
