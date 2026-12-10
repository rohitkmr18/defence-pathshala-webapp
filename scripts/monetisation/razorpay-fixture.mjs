import { createHmac, timingSafeEqual } from 'node:crypto';
const id = (prefix, value) => typeof value === 'string' && new RegExp('^'+prefix+'_[a-zA-Z0-9]{1,80}$').test(value);
function validSignature(secret, body, signature) {
  if (typeof secret !== 'string' || !secret || typeof signature !== 'string' || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  return timingSafeEqual(createHmac('sha256',secret).update(body).digest(), Buffer.from(signature,'hex'));
}
function captured(payment) {
  return payment && id('order',payment.order_id) && id('pay',payment.id) && payment.status === 'captured'
    && payment.captured === true && payment.currency === 'INR' && payment.amount_refunded === 0
    && Number.isSafeInteger(payment.amount) && payment.amount > 0
    ? {order:payment.order_id,payment:payment.id,amount:payment.amount,currency:'INR'} : null;
}
export function readCapturedWebhook(secret, raw, signature) {
  if (!Buffer.isBuffer(raw) || raw.length > 262144 || !validSignature(secret,raw,signature)) return null;
  try {
    const incoming=JSON.parse(raw.toString('utf8'));
    return incoming.event === 'payment.captured' ? captured(incoming.payload?.payment?.entity) : null;
  } catch { return null; }
}
/** readPayment must be a trusted server-side gateway fetch. The browser payload is not payment evidence. */
export async function verifyCheckout({secret, expectedOrder, paymentId, signature, readPayment}) {
  if (!id('order', expectedOrder) || !id('pay', paymentId) || !validSignature(secret,expectedOrder+'|'+paymentId,signature)) return null;
  const evidence=captured(await readPayment(paymentId));
  return evidence?.order === expectedOrder && evidence.payment === paymentId ? evidence : null;
}
