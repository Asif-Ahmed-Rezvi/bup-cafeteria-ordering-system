import { handle, jsonOk } from "@/server/http";
import { clearSessionCookie } from "@/lib/auth/session";

export async function POST() {
  return handle(async () => {
    await clearSessionCookie();
    return jsonOk();
  });
}
