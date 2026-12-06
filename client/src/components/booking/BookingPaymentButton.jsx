import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { PALETTE } from '../../utils/palette';

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-razorpay-checkout]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpayCheckout = 'true';
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Starts a Razorpay order for an existing pending booking. The amount and
 * order id come from the server; the browser only receives the public key id.
 * A booking is never shown as confirmed until /verify-payment passes.
 */
export default function BookingPaymentButton({ booking, onPaid, className = 'btn-primary' }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function pay() {
    setLoading(true);
    setMessage('');
    try {
      const { data } = await api.post(`/bookings/${booking._id}/payment-order`);
      const order = data.data;

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setMessage(t('bookings.checkoutUnavailable'));
        return;
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: t('common.appName'),
        description: booking.itemName,
        order_id: order.orderId,
        prefill: {
          name: booking.userName || '',
          email: booking.userEmail || '',
        },
        theme: { color: PALETTE.brass[500] },
        handler: async (response) => {
          try {
            const verified = await api.post(`/bookings/${booking._id}/verify-payment`, {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success(t('bookings.paymentConfirmed'));
            onPaid?.(verified.data.data);
          } catch (error) {
            const errorMessage = error.response?.data?.message || t('bookings.paymentVerifyError');
            setMessage(errorMessage);
            toast.error(errorMessage);
          }
        },
        modal: {
          ondismiss: () => setMessage(t('bookings.paymentCancelled')),
        },
      });
      checkout.open();
    } catch (error) {
      const errorMessage = error.response?.data?.message || t('bookings.paymentStartError');
      setMessage(errorMessage);
      if (error.response?.status !== 501) toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={pay} disabled={loading} className={className}>
        {loading ? t('bookings.startingPayment') : t('bookings.payNow')}
      </button>
      {message && <p className="mt-2 text-xs leading-5 text-danger-700 dark:text-danger-300">{message}</p>}
    </div>
  );
}
