import { appRouter } from "@/server";
import { getAuthSession } from "@/lib/auth";

export const serverClient = appRouter.createCaller({
  getSession: getAuthSession,
});
