import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { mergeQuery } from "@/lib/utils";

export function useQueryChange() {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();

  const handleQueryChange = useCallback(
    (initialUrl: string, query: Record<string, string | null | undefined>) => {
      const url = mergeQuery(initialUrl, params, query);

      if (pathname === initialUrl) {
        router.replace(url);
      } else {
        router.push(url);
      }
    },
    [params, pathname, router]
  );

  return handleQueryChange;
}
