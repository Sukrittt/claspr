export enum NovuEvent {
  Claspr = "scribe",
}

interface NovuPayload {
  to: { subscriberId: string; email?: string; firstName?: string };
  payload: Record<string, unknown>;
}

/**
 * Notifications are best effort. Callers await this in the middle of a mutation, so a
 * Novu outage or a revoked key must never throw and leave the mutation half finished.
 */
export const novu = {
  async trigger(name: NovuEvent, { to, payload }: NovuPayload) {
    if (!process.env.NOVU_API_KEY) return;

    try {
      const res = await fetch("https://api.novu.co/v1/events/trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `ApiKey ${process.env.NOVU_API_KEY}`,
        },
        body: JSON.stringify({ name, to, payload }),
        signal: AbortSignal.timeout(3000),
      });

      if (!res.ok) console.error("Novu trigger failed:", res.status);
    } catch (error) {
      console.error("Novu trigger failed:", error);
    }
  },
};
