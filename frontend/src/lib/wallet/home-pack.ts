import { unstable_cache } from "next/cache";
import { cheapestPack, type PackRate } from "./rupee-hint";
import { walletRPC } from "./server";

/** The cheapest enabled coin pack for the homepage, read once an hour. Throwing keeps a failed read out of the cache. */
const load = unstable_cache(async (): Promise<PackRate> => {
  const snapshot = await walletRPC<{ plans?: Parameters<typeof cheapestPack>[0] } | null>("dp_wallet_snapshot", { p_user: null });
  const pack = cheapestPack(snapshot?.plans);
  if (!pack) throw Error("No coin pack is enabled");
  return pack;
}, ["home-coin-pack-v1"], { revalidate: 3600 });

export const homeCoinPack = () => load().catch(() => null);
