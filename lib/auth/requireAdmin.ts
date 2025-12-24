import { appConfig } from "@/src/config/appConfig";
import { requireUser, requireAdminRole } from "@/lib/auth/auth-server";

export async function requireAdmin(req?: Request) {
  const decoded = await requireUser(req);
  const role = await requireAdminRole(appConfig.orgId, decoded.uid, req);
  return { uid: decoded.uid, role };
}