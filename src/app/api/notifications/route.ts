import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser } from "@/server/auth";
import { listNotifications } from "@/server/notifications";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    return NextResponse.json({
      notifications: await listNotifications(user.uid),
    });
  });
}
