"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  subscribeToOrder,
  submitPayment,
  cancelOrder,
} from "@/services/orderService";
import { getSettings } from "@/services/settingsService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { FullPageSpinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/status-badge";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import {
  formatCurrency,
  formatDate,
  firebaseErrorMessage,
  isValidBdPhone,
  isValidTransactionId,
} from "@/lib/utils";
import type {
  Order,
  PaymentMethod,
  SystemSettings,
} from "@/lib/types";
import {
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/types";
import {
  AlertCircle,
  Ticket,
  Receipt,
  XCircle,
  CheckCircle2,
  Copy,
} from "lucide-react";

const TIMELINE: OrderStatus[] = [
  "pending_payment",
  "payment_submitted",
  "payment_approved",
  "preparing",
  "ready",
  "collected",
];

export default function OrderTrackingPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId;
  const { user } = useAuth();
  const toast = useToast();

  const [order, setOrder] = React.useState<Order | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);
  const [settings, setSettings] = React.useState<SystemSettings | null>(null);

  React.useEffect(() => {
    const unsub = subscribeToOrder(orderId, (o) => {
      setOrder(o);
      setNotFound(!o);
      setLoading(false);
    });
    return () => unsub();
  }, [orderId]);

  React.useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  if (loading) return <FullPageSpinner label="Loading order…" />;

  if (notFound || !order) {
    return (
      <EmptyState
        icon={<Receipt className="h-6 w-6" />}
        title="Order not found"
        description="This order doesn't exist or you don't have access to it."
        action={
          <Button asChild>
            <Link href="/orders">My orders</Link>
          </Button>
        }
      />
    );
  }

  // Defensive: customers can only view their own orders.
  if (user && order.userId !== user.uid) {
    return (
      <EmptyState
        icon={<XCircle className="h-6 w-6" />}
        title="Access denied"
        description="You can only view your own orders."
        action={
          <Button asChild>
            <Link href="/orders">My orders</Link>
          </Button>
        }
      />
    );
  }

  const canSubmitPayment =
    order.orderStatus === "pending_payment" ||
    order.orderStatus === "payment_submitted";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Order {order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge status={order.orderStatus} />
      </div>

      {/* Pickup token */}
      {order.pickupToken && order.paymentStatus === "approved" && (
        <PickupTokenCard token={order.pickupToken} />
      )}

      {/* Rejection */}
      {order.orderStatus === "payment_rejected" && (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-medium">Payment rejected</p>
            <p className="mt-0.5">
              {order.rejectionReason || "Your payment could not be verified."}
            </p>
            <Button asChild size="sm" variant="outline" className="mt-3">
              <Link href="/cafeterias">Place a new order</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Timeline */}
      {order.orderStatus !== "payment_rejected" &&
        order.orderStatus !== "cancelled" && (
          <OrderTimeline current={order.orderStatus} />
        )}

      {/* Payment submission */}
      {canSubmitPayment && (
        <PaymentForm order={order} settings={settings} toast={toast} />
      )}

      {/* Items + totals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Order details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.items.map((it) => (
            <div key={it.menuItemId} className="flex justify-between text-sm">
              <span>
                {it.itemName}{" "}
                <span className="text-muted-foreground">× {it.quantity}</span>
              </span>
              <span>{formatCurrency(it.totalPrice)}</span>
            </div>
          ))}
          <div className="space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.serviceCharge > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service charge</span>
                <span>{formatCurrency(order.serviceCharge)}</span>
              </div>
            )}
            <div className="flex justify-between border-t pt-2 font-semibold">
              <span>Total</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between border-t pt-3 text-sm">
            <span className="text-muted-foreground">Payment status</span>
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          {order.transactionId && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono">{order.transactionId}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {canSubmitPayment && (
        <CancelOrderButton order={order} toast={toast} />
      )}
    </div>
  );
}

function PickupTokenCard({ token }: { token: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <Card className="border-primary/40 bg-accent/40">
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Ticket className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">Your pickup token</p>
          <p className="text-2xl font-bold tracking-wide">{token}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            navigator.clipboard?.writeText(token);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
      </CardContent>
    </Card>
  );
}

function OrderTimeline({ current }: { current: OrderStatus }) {
  const idx = TIMELINE.indexOf(current);
  return (
    <Card>
      <CardContent className="p-5">
        <ol className="space-y-4">
          {TIMELINE.map((status, i) => {
            const done = i < idx;
            const active = i === idx;
            return (
              <li key={status} className="flex items-center gap-3">
                <span
                  className={
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold " +
                    (done
                      ? "border-primary bg-primary text-primary-foreground"
                      : active
                        ? "border-primary text-primary"
                        : "border-muted text-muted-foreground")
                  }
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                </span>
                <span
                  className={
                    "text-sm " +
                    (active
                      ? "font-semibold text-foreground"
                      : done
                        ? "text-foreground"
                        : "text-muted-foreground")
                  }
                >
                  {ORDER_STATUS_LABELS[status]}
                </span>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}

function PaymentForm({
  order,
  settings,
  toast,
}: {
  order: Order;
  settings: SystemSettings | null;
  toast: ReturnType<typeof useToast>;
}) {
  const [method, setMethod] = React.useState<PaymentMethod>(
    order.paymentMethod ?? "bkash"
  );
  const [senderNumber, setSenderNumber] = React.useState(
    order.senderNumber ?? ""
  );
  const [transactionId, setTransactionId] = React.useState(
    order.transactionId ?? ""
  );
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const payNumber =
    method === "bkash" ? settings?.bkashNumber : settings?.nagadNumber;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidBdPhone(senderNumber)) {
      setError("Enter the valid number you paid from (e.g. 01XXXXXXXXX).");
      return;
    }
    if (!isValidTransactionId(transactionId)) {
      setError("Enter a valid transaction ID.");
      return;
    }
    setSubmitting(true);
    try {
      await submitPayment(order, { paymentMethod: method, senderNumber, transactionId });
      toast.success(
        "Payment submitted",
        "The cafeteria manager will verify it shortly."
      );
    } catch (err) {
      setError(firebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="border-primary/30">
      <CardHeader>
        <CardTitle className="text-base">
          {order.paymentStatus === "submitted"
            ? "Update payment details"
            : "Submit your payment"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 rounded-md border bg-muted/40 p-3 text-sm">
          <p className="font-medium">
            Pay {formatCurrency(order.totalAmount)} via{" "}
            {method === "bkash" ? "bKash" : "Nagad"}
          </p>
          <p className="mt-1 text-muted-foreground">
            Send money to:{" "}
            <span className="font-mono font-semibold text-foreground">
              {payNumber || "Not configured — contact the cafeteria"}
            </span>
          </p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="method">Payment method</Label>
            <Select
              id="method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            >
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sender">Your sender number</Label>
            <Input
              id="sender"
              type="tel"
              inputMode="numeric"
              placeholder="01XXXXXXXXX"
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="trx">Transaction ID (TrxID)</Label>
            <Input
              id="trx"
              placeholder="e.g. TX987654"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" loading={submitting}>
            {order.paymentStatus === "submitted"
              ? "Resubmit payment"
              : "Submit payment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function CancelOrderButton({
  order,
  toast,
}: {
  order: Order;
  toast: ReturnType<typeof useToast>;
}) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  return (
    <>
      <Button
        variant="ghost"
        className="w-full text-destructive"
        onClick={() => setOpen(true)}
      >
        Cancel order
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader>
          <DialogTitle>Cancel this order?</DialogTitle>
          <DialogDescription>
            Order {order.orderNumber} will be cancelled. If you&apos;ve already
            paid, contact the cafeteria for a refund.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Keep order
          </Button>
          <Button
            variant="destructive"
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await cancelOrder(order);
                toast.info("Order cancelled");
                setOpen(false);
              } catch (err) {
                toast.error("Couldn't cancel", firebaseErrorMessage(err));
              } finally {
                setBusy(false);
              }
            }}
          >
            Cancel order
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
