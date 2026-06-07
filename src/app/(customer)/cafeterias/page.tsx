"use client";

import Link from "next/link";
import { useCafeterias } from "@/hooks/useCafeterias";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { MapPin, Store, ChevronRight } from "lucide-react";

export default function CafeteriasPage() {
  const { cafeterias, loading, error } = useCafeterias(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Cafeterias</h1>
        <p className="text-muted-foreground">
          Choose a cafeteria to browse its menu and place an order.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<Store className="h-6 w-6" />}
          title="Couldn't load cafeterias"
          description={error}
        />
      ) : cafeterias.length === 0 ? (
        <EmptyState
          icon={<Store className="h-6 w-6" />}
          title="No cafeterias available"
          description="There are no active cafeterias right now. Please check back later."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cafeterias.map((c) => (
            <Link key={c.id} href={`/cafeterias/${c.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Store className="h-6 w-6" />
                    </div>
                    <Badge variant="secondary">{c.code}</Badge>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{c.name}</h3>
                  {c.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {c.location || "On campus"}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
