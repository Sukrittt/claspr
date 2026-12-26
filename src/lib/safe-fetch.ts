import "server-only";
import { isIP, BlockList } from "net";
import { lookup } from "dns/promises";

const blocked = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 3],
] as const)
  blocked.addSubnet(net, prefix, "ipv4");

// Only global unicast IPv6 (2000::/3) is public. This also rejects ::1 and mapped IPv4.
const publicV6 = new BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");

function isPublicAddress(address: string) {
  return isIP(address) === 4
    ? !blocked.check(address, "ipv4")
    : publicV6.check(address, "ipv6");
}

/**
 * Fetches a user supplied URL, refusing private and link-local hosts on every redirect hop.
 */
// ponytail: DNS is resolved separately from the fetch, so a rebinding host can slip through.
// Pin the resolved address with a custom dispatcher if this ever runs next to internal services.
export async function fetchPublicUrl(href: string) {
  let url = new URL(href);

  for (let hop = 0; hop < 4; hop++) {
    if (!["http:", "https:"].includes(url.protocol))
      throw new Error("Unsupported protocol");

    const addresses = await lookup(url.hostname.replace(/^\[|\]$/g, ""), {
      all: true,
    });

    if (!addresses.every(({ address }) => isPublicAddress(address)))
      throw new Error("Host is not public");

    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });

    const location = res.headers.get("location");
    if (res.status < 300 || res.status >= 400 || !location) return res;

    url = new URL(location, url);
  }

  throw new Error("Too many redirects");
}
