import Link from "next/link";
import { redirect } from "next/navigation";

import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { HamburgMenu } from "./hamburg-menu";
import { BreadCrumbs } from "./bread-crumbs";
import { Credits } from "@/components/custom/credits";
import { buttonVariants } from "@/components/ui/button";
import { NotificationBell } from "@/components/custom/notification-bell";

export const Navbar = async () => {
  const session = await getAuthSession();

  // Public pages such as /about also render this navbar without a session.
  const dbUser =
    session &&
    (await db.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, credits: true, name: true },
    }));

  if (session && !dbUser?.role) redirect("/onboarding");

  return (
    <nav className="flex h-[6vh] items-center justify-between border-b border-slate-300 px-4 py-3 dark:border-border sm:px-8">
      <div className="flex items-center gap-x-4">
        {session && dbUser?.role && (
          <HamburgMenu role={dbUser.role} session={session} />
        )}

        <BreadCrumbs />
      </div>

      {!session || !dbUser?.role ? (
        <Link href="/sign-in" className={buttonVariants({ size: "sm" })}>
          Sign In
        </Link>
      ) : (
        <div className="flex items-center gap-x-4">
          <Credits
            role={dbUser.role}
            credits={dbUser.credits}
            username={dbUser.name ?? "Unknown"}
          />
          <NotificationBell userId={session.user.id} />
        </div>
      )}
    </nav>
  );
};
