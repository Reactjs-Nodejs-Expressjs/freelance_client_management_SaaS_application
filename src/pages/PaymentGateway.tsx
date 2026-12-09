import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, CreditCard, QrCode, ShieldCheck, ArrowLeft, Smartphone, Building2 } from "lucide-react";
import { formatCurrency, type Currency } from "@/lib/currency";
import { buildPaymentScannerUrl, getQrCodeImageUrl } from "@/lib/paymentScanner";

export default function PaymentGateway() {
  const params = new URLSearchParams(window.location.search);
  const provider = params.get("provider") === "paypal" ? "PayPal" : "Razorpay";
  const email = params.get("email") || "";
  const amount = Number(params.get("amount") || "0");
  const currency = (params.get("currency") || "INR") as Currency;
  const project = params.get("project") || "Project Payment";
  const company = params.get("company") || "Strategic Brand Solutions";
  const upiId = params.get("upiId") || "akhilthadaka1@ybl";

  const [selectedTab, setSelectedTab] = useState<"upi" | "card" | "netbanking">("upi");
  const [paid, setPaid] = useState(false);

  const scannerPayload =
    buildPaymentScannerUrl({
      paymentType: provider,
      email,
      upiId,
      amount,
      currency,
      projectName: project,
      companyName: company,
    }) || "";

  const handleBack = () => {
    if (window.opener) {
      window.close();
    } else {
      window.history.back();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-slate-800 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-blue-100 font-medium">{provider} Payment Gateway</p>
              <h1 className="text-lg font-bold mt-0.5">{company}</h1>
            </div>
            <Badge className="bg-white/20 text-white border-0 text-xs">Secured</Badge>
          </div>
          <div className="mt-4 pt-3 border-t border-white/20 flex items-baseline justify-between">
            <span className="text-xs text-blue-100 truncate max-w-[200px]">{project}</span>
            <span className="text-2xl font-extrabold">{formatCurrency(amount, currency)}</span>
          </div>
        </div>

        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-slate-300 flex items-center justify-between">
            <span>Payee Email</span>
            <span className="font-mono text-xs text-blue-400 break-all">{email || "—"}</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {paid ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
              <h2 className="text-lg font-bold text-white">Payment Initiated</h2>
              <p className="text-xs text-slate-400">
                {formatCurrency(amount, currency)} via {provider} ({email})
              </p>
              <Button onClick={handleBack} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                Return to Dashboard
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={selectedTab === "upi" ? "default" : "outline"}
                  className={selectedTab === "upi" ? "bg-blue-600 text-white" : "border-slate-700 text-slate-300"}
                  onClick={() => setSelectedTab("upi")}
                >
                  <QrCode className="w-3.5 h-3.5 mr-1" /> QR / UPI
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={selectedTab === "card" ? "default" : "outline"}
                  className={selectedTab === "card" ? "bg-blue-600 text-white" : "border-slate-700 text-slate-300"}
                  onClick={() => setSelectedTab("card")}
                >
                  <CreditCard className="w-3.5 h-3.5 mr-1" /> Card
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={selectedTab === "netbanking" ? "default" : "outline"}
                  className={selectedTab === "netbanking" ? "bg-blue-600 text-white" : "border-slate-700 text-slate-300"}
                  onClick={() => setSelectedTab("netbanking")}
                >
                  <Building2 className="w-3.5 h-3.5 mr-1" /> Bank
                </Button>
              </div>

              {selectedTab === "upi" && (
                <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-4 flex flex-col items-center gap-3 text-center">
                  <div className="p-3 bg-white rounded-lg">
                    <img
                      src={getQrCodeImageUrl(scannerPayload, 180)}
                      alt={`${provider} QR Code`}
                      className="w-40 h-40"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                    <span>Scan with any UPI / {provider} supported app</span>
                  </div>
                </div>
              )}

              {selectedTab !== "upi" && (
                <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-4 space-y-2 text-xs text-slate-300">
                  <p className="font-semibold text-white">
                    {selectedTab === "card" ? "Credit / Debit Card Checkout" : "Netbanking Checkout"}
                  </p>
                  <p className="text-slate-400">
                    To process live card or netbanking transactions via {provider}, configure your live Razorpay Key ID in Admin Settings, or complete payment via QR above.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>256-bit Encrypted {provider} Checkout</span>
              </div>

              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={handleBack} className="border-slate-700 text-slate-300">
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button
                  type="button"
                  onClick={() => setPaid(true)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  Confirm Payment ({formatCurrency(amount, currency)})
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
