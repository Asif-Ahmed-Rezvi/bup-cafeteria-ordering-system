import { handle, jsonOk } from "@/server/http";
import { requireUser } from "@/server/auth";
import { markAllRead } from "@/server/notifications";

export async function POST() {
  return handle(async () => {
    const user = await requireUser();
    await markAllRead(user.uid);
    return jsonOk();
  });
}
