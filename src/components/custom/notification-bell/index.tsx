"use client";
import { useAtom } from "jotai";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { Bell, BellDot } from "lucide-react";

import { paymentHistoryModalAtom } from "@/atoms";

// The inbox is a large bundle that no page needs for its first paint.
const Inbox = dynamic(
  async () => {
    const [{ Inbox }, { dark }] = await Promise.all([
      import("@novu/react"),
      import("@novu/react/themes"),
    ]);

    const ThemedInbox = ({
      isDark,
      ...props
    }: React.ComponentProps<typeof Inbox> & { isDark: boolean }) => (
      <Inbox
        {...props}
        appearance={{ baseTheme: isDark ? dark : undefined }}
      />
    );

    return ThemedInbox;
  },
  { ssr: false, loading: () => <Bell className="h-4 w-4" /> },
);

export const NotificationBell = ({ userId }: { userId: string }) => {
  const router = useRouter();
  const { resolvedTheme } = useTheme();

  const [, setPaymentHistoryModal] = useAtom(paymentHistoryModalAtom);

  const handleNavigation = (path: string) => {
    if (path.endsWith("PAYMENT_HISTORY")) {
      setPaymentHistoryModal(true);
      return;
    }

    router.push(path);
  };

  return (
    <Inbox
      isDark={resolvedTheme === "dark"}
      subscriberId={userId}
      applicationIdentifier={process.env.NEXT_PUBLIC_APPLICATION_IDENTIFIER!}
      routerPush={handleNavigation}
      renderBell={(unreadCount) =>
        unreadCount.total > 0 ? (
          <BellDot className="h-4 w-4 text-red-500" />
        ) : (
          <Bell className="h-4 w-4" />
        )
      }
    />
  );
};
