const crypto = require('node:crypto');

const DECLINED_CARD_PATTERNS = new Set(['0002', '0000', '9995']);

/**
 * Simulates payment authorization for cash, card, and online orders.
 * Raw PAN and CVV values are never accepted or stored by the simulator.
 */
function simulatePayment({ paymentMethod, amount = 0, paymentSimulation = {} }) {
  if (paymentMethod === 'cash') {
    return {
      ok: true,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      requiresApproval: true,
      autoApproved: false,
      paymentDetails: {
        provider: 'cash',
        simulatedOutcome: 'pending'
      }
    };
  }

  const scenario = (paymentSimulation.scenario || 'approve').toLowerCase();
  const rawLast4 = String(paymentSimulation.cardLast4 || '').replace(/\D/g, '').slice(-4);
  const cardLast4 = rawLast4.length === 4 ? rawLast4 : (paymentMethod === 'card' ? '4242' : undefined);
  const cardBrand = paymentSimulation.cardBrand || (paymentMethod === 'online' ? 'Online Wallet' : 'Visa');

  if (scenario === 'decline' || rawLast4 === '0002' || rawLast4 === '0000') {
    return {
      ok: false,
      statusCode: 402,
      failureReason: 'Simulated card payment was declined by the issuer. Try test card ending in 4242 or select Cash.',
      paymentStatus: 'failed',
      paymentDetails: {
        provider: 'simulated-gateway',
        cardBrand,
        cardLast4,
        simulatedOutcome: 'declined',
        failureReason: 'Card declined (simulated)'
      }
    };
  }

  if (scenario === 'insufficient_funds' || rawLast4 === '9995') {
    return {
      ok: false,
      statusCode: 402,
      failureReason: 'Simulated payment failed due to insufficient funds.',
      paymentStatus: 'failed',
      paymentDetails: {
        provider: 'simulated-gateway',
        cardBrand,
        cardLast4,
        simulatedOutcome: 'declined',
        failureReason: 'Insufficient funds (simulated)'
      }
    };
  }

  if (scenario === 'expired_card') {
    return {
      ok: false,
      statusCode: 402,
      failureReason: 'Simulated payment failed because the card is expired.',
      paymentStatus: 'failed',
      paymentDetails: {
        provider: 'simulated-gateway',
        cardBrand,
        cardLast4,
        simulatedOutcome: 'declined',
        failureReason: 'Expired card (simulated)'
      }
    };
  }

  if (DECLINED_CARD_PATTERNS.has(rawLast4)) {
    return {
      ok: false,
      statusCode: 402,
      failureReason: 'Simulated payment was declined.',
      paymentStatus: 'failed',
      paymentDetails: {
        provider: 'simulated-gateway',
        cardBrand,
        cardLast4,
        simulatedOutcome: 'declined',
        failureReason: 'Card declined (simulated)'
      }
    };
  }

  const transactionId = `SIM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  return {
    ok: true,
    paymentStatus: 'paid',
    orderStatus: 'confirmed',
    requiresApproval: false,
    autoApproved: true,
    amountAuthorized: amount,
    paymentDetails: {
      provider: 'simulated-gateway',
      transactionId,
      cardBrand,
      cardLast4,
      simulatedOutcome: 'approved',
      paidAt: new Date()
    }
  };
}

module.exports = { simulatePayment };
