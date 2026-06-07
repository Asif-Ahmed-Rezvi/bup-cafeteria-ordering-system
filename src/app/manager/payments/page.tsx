"use client";

import * as React from "react";
import { useManagerOrders } from "@/hooks/useManagerOrders";
import { useMyCafeteria } from "@/hooks/useMyCafeteria";
import { useAuth } from "@/context/AuthContext";
import { approvePayment, rejectPayment } from "@/services/paymentService";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate, firebaseErrorMessage } from "@/lib/utils";
import type { Order } from "@/lib/types";
import { CheckCircle2, CreditCard, Phone, Hash, User } from "lucide-react";

export default function PaymentQueuePage() {
  const { pendingPayments, loading } = useManagerOrders();
  const { cafeteria } = useMyCafeteria();
  const { user } = useAuth();
  const toast = useToast();

  const [rejectTarget, setRejectTarget] = React.useState<Order | null>(null);
  const [reason, setReason] = React.useState("");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  async function approve(order: Order) {
    if (!cafeteria || !user) return;
    setBusyId(order.id);
    try {
      const token = await approvePayment(order, cafeteria, user.uid);
      toast.success("Payment approved", `Pickup token ${token} generated.`);
    } catch (err) {
      toast.error("Couldn't approve", firebaseErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmReject() {
    if (!rejectTarget || !user) return;
    setBusyId(rejectTarget.id);
    try {
      await rejectPayment(rejectTarget, user.uid, reason);
      toast.info("Payment rejected");
      setRejectTarget(null);
      setReason("");
    } catch (err) {
      toast.error("Couldn't reject", firebaseErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Payment verification</h1>
        <p className="text-muted-foreground">
          Check the SMS on your payment phone, then approve or reject each
          submission.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : pendingPayments.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" />}
          title="All caught up"
          description="There are no payments awaiting verification."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {pendingPayments.map((order) => (
            <Card key={order.id}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-lg font-semibold">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <Badge variant="warning" className="uppercase">
                    {order.paymentMethod}
                  </Badge>
                </div>

                <div className="rounded-md border bg-muted/40 p-3 text-sm">
                  <Detail
                    icon={<DollarIcon />}
                    label="Amount"
                    value={formatCurrency(order.totalAmount)}
                    bold
                  />
                  <Detail
                    icon={<Phone className="h-4 w-4" />}
                    label="Sender number"
                    value={order.senderNumber ?? "—"}
                  />
                  <Detail
                    icon={<Hash className="h-4 w-4" />}
                    label="Transaction ID"
                    value={order.transactionId ?? "—"}
                    mono
                  />
                  <Detail
                    icon={<User className="h-4 w-4" />}
                    label="Customer"
                    value={`${order.customerName} · ${order.customerPhone}`}
                  />
                </div>

                <div className="text-sm">
                  <p className="mb-1 font-medium">Items</p>
                  <ul className="space-y-0.5 text-muted-foreground">
                    {order.items.map((it) => (
                      <li key={it.menuItemId} className="flex justify-between">
                        <span>
                          {it.itemName} × {it.quantity}
                        </span>
                        <span>{formatCurrency(it.totalPrice)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="success"
                    className="flex-1"
                    loading={busyId === order.id}
                    onClick={() => approve(order)}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 text-destructive"
                    disabled={busyId === order.id}
                    onClick={() => {
                      setRejectTarget(order);
                      setReason("");
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={!!rejectTarget}
        onOpenChange={(o) => !o && setRejectTarget(null)}
      >
        <DialogHeader>
          <DialogTitle>Reject payment</DialogTitle>
          <DialogDescription>
            Let the customer know why their payment for{" "}
            {rejectTarget?.orderNumber} couldn&apos;t be verified.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="e.g. No matching transaction found on our payment number."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => setRejectTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            loading={busyId === rejectTarget?.id}
            onClick={confirmReject}
          >
            Reject payment
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

function DollarIcon() {
  return <CreditCard className="h-4 w-4" />;
}

function Detail({
  icon,
  label,
  value,
  bold,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  bold?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="flex items-center gap-2 text-muted-foreground">
        {icon}
        {label}
      </span>
      <span
        className={
          (bold ? "font-semibold " : "") + (mono ? "font-mono" : "")
        }
      >
        {value}
      </span>
    </div>
  );
}
