import { handle, jsonOk } from "@/server/http";
import { requireUser } from "@/server/auth";
import { markRead } from "@/server/notifications";

type Params = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser();
    const { id } = await params;
    await markRead(id, user.uid);
    return jsonOk();
  });
}
