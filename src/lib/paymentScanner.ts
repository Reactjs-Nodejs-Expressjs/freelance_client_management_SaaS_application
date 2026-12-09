export const MANUAL_PAYMENT_TYPES = [
  "Cash",
  "Bank Transfer",
  "UPI/GPay",
  "Razorpay",
  "PayPal",
  "Cheque",
] as const;

export const REQUEST_PAYMENT_TYPES = [
  "UPI/GPay",
  "Razorpay",
  "PayPal",
  "Bank Transfer",
] as const;

export const CLIENT_PAYMENT_METHODS = [
  "GPay",
  "PhonePe",
  "Paytm",
  "Razorpay",
  "PayPal",
  "Bank Transfer",
  "Other",
] as const;

export function isEmailScannerPaymentType(paymentType: string): boolean {
  return paymentType === "PayPal" || paymentType === "Razorpay";
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export interface ScannerPayloadParams {
  paymentType: string;
  email?: string;
  upiId?: string;
  amount?: number | string;
  currency?: string;
  projectName?: string;
  companyName?: string;
}

export function buildPaymentScannerUrl({
  paymentType,
  email = "",
  upiId = "akhilthadaka1@ybl",
  amount,
  currency = "INR",
  projectName = "Project Payment",
  companyName = "Strategic Brand Solutions",
}: ScannerPayloadParams): string | null {
  const numericAmount = Number(amount);
  const hasAmount = Number.isFinite(numericAmount) && numericAmount > 0;
  const formattedAmount = hasAmount ? numericAmount.toFixed(2) : "";
  const cleanEmail = email.trim();

  if (paymentType === "PayPal") {
    if (!cleanEmail) return null;
    const base = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(cleanEmail)}`;
    const amtPart = formattedAmount ? `&amount=${encodeURIComponent(formattedAmount)}` : "";
    return `${base}${amtPart}&currency_code=${encodeURIComponent(currency)}&item_name=${encodeURIComponent(projectName)}`;
  }

  if (paymentType === "Razorpay") {
    if (!cleanEmail) return null;
    const amtPart = formattedAmount ? `&amount=${encodeURIComponent(formattedAmount)}` : "";
    return `razorpay://pay?email=${encodeURIComponent(cleanEmail)}${amtPart}&currency=${encodeURIComponent(currency)}&project=${encodeURIComponent(projectName)}`;
  }

  const cleanUpi = upiId.trim() || "akhilthadaka1@ybl";
  const amtParam = formattedAmount ? `&am=${encodeURIComponent(formattedAmount)}` : "";
  return `upi://pay?pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(companyName)}&cu=${encodeURIComponent(currency)}${amtParam}`;
}

export function getQrCodeImageUrl(data: string, size = 180): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

export interface GatewayRedirectParams {
  paymentType: string;
  email: string;
  amount: number | string;
  currency?: string;
  projectName?: string;
  companyName?: string;
  upiId?: string;
  razorpayKeyId?: string;
  onRazorpaySuccess?: (response: { razorpay_payment_id?: string }) => void;
}

export function buildGatewayCheckoutUrl({
  paymentType,
  email,
  amount,
  currency = "INR",
  projectName = "Project Payment",
  companyName = "Strategic Brand Solutions",
  upiId = "akhilthadaka1@ybl",
}: GatewayRedirectParams): string {
  const numericAmount = Number(amount);
  const formattedAmount = Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount.toFixed(2) : "0.00";
  const cleanEmail = email.trim();

  if (paymentType === "PayPal") {
    return `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(cleanEmail)}&amount=${encodeURIComponent(formattedAmount)}&currency_code=${encodeURIComponent(currency)}&item_name=${encodeURIComponent(projectName)}`;
  }

  const params = new URLSearchParams({
    provider: "razorpay",
    email: cleanEmail,
    amount: formattedAmount,
    currency,
    project: projectName,
    company: companyName,
    upiId,
  });
  return `/payment-gateway?${params.toString()}`;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openPaymentGateway(params: GatewayRedirectParams): Promise<void> {
  if (params.paymentType === "Razorpay" && params.razorpayKeyId?.trim()) {
    const loaded = await loadRazorpayScript();
    if (loaded && (window as any).Razorpay) {
      const rzp = new (window as any).Razorpay({
        key: params.razorpayKeyId.trim(),
        amount: Math.round(Number(params.amount) * 100),
        currency: params.currency || "INR",
        name: params.companyName || "Strategic Brand Solutions",
        description: params.projectName || "Project Payment",
        prefill: { email: params.email.trim() },
        theme: { color: "#2563eb" },
        handler: (response: { razorpay_payment_id?: string }) => {
          params.onRazorpaySuccess?.(response);
        },
      });
      rzp.open();
      return;
    }
  }

  const url = buildGatewayCheckoutUrl(params);
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) {
    window.location.href = url;
  }
}
