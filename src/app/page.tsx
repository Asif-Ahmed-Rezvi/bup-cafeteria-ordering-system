"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ROLE_HOME } from "@/lib/types";
import {
  Store,
  CreditCard,
  Ticket,
  ChefHat,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

export default function LandingPage() {
  const { user, loading } = useAuth();
  const { role } = useUserRole();
  const router = useRouter();

  // Send signed-in users to their role home.
  React.useEffect(() => {
    if (!loading && user && role) {
      router.replace(ROLE_HOME[role]);
    }
  }, [loading, user, role, router]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="container py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              Multi-cafeteria ordering for BUP
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">
              Order ahead. Skip the queue.{" "}
              <span className="text-primary">Pick up with a token.</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">
              Browse menus across every BUP cafeteria, pay with bKash or Nagad,
              and collect your food using a unique pickup token — all from your
              phone.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/register">Create an account</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">I already have one</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30 py-16">
          <div className="container">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <Feature
                icon={<Store className="h-6 w-6" />}
                title="Multiple cafeterias"
                desc="Main, Business Building, Engineering and more — each with its own menu."
              />
              <Feature
                icon={<CreditCard className="h-6 w-6" />}
                title="Manual bKash / Nagad"
                desc="Pay manually and submit your transaction ID for quick verification."
              />
              <Feature
                icon={<Ticket className="h-6 w-6" />}
                title="Pickup tokens"
                desc="A unique token like MC-529184 is generated after payment approval."
              />
              <Feature
                icon={<ChefHat className="h-6 w-6" />}
                title="Live kitchen status"
                desc="Track your order from preparing to ready to collected in real time."
              />
              <Feature
                icon={<ShieldCheck className="h-6 w-6" />}
                title="Role-based access"
                desc="Separate dashboards for customers, managers, kitchen and admins."
              />
              <Feature
                icon={<Smartphone className="h-6 w-6" />}
                title="Installable PWA"
                desc="Add to your home screen and order like a native app, offline-ready."
              />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="container py-16">
          <h2 className="text-center text-2xl font-bold">How it works</h2>
          <div className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["1", "Browse & order", "Pick a cafeteria and add items to your cart."],
              ["2", "Pay & submit", "Pay via bKash/Nagad and submit your TrxID."],
              ["3", "Get approved", "The manager verifies your payment."],
              ["4", "Collect", "Show your pickup token at the counter."],
            ].map(([n, t, d]) => (
              <div key={n} className="rounded-xl border p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {n}
                </div>
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <Logo href={null} />
          <p>© {new Date().getFullYear()} Bangladesh University of Professionals.</p>
        </div>
      </footer>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        {icon}
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
