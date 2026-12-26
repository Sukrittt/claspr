import { ZodError } from "zod";
import superjson from "superjson";
import { TRPCError, initTRPC } from "@trpc/server";

import { getAuthSession } from "@/lib/auth";

export const createTRPCContext = () => {
  let session: ReturnType<typeof getAuthSession> | undefined;

  // Memoised so a batch of procedures does one session lookup instead of one each.
  return { getSession: () => (session ??= getAuthSession()) };
};

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

const enforcedUserIsAuthed = t.middleware(async ({ ctx, next }) => {
  const session = await ctx.getSession();

  if (!session) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "User is not authenticated",
    });
  }

  return next({
    ctx: {
      userId: session.user.id,
      email: session.user.email,
      username: session.user.name,
    },
  });
});

export const privateProcedure = t.procedure.use(enforcedUserIsAuthed);
