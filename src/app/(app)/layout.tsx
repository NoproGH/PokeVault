import { requireUser } from "@/lib/auth";
import { AppFrame } from "@/components/layout/AppFrame";
import { claimableCount, syncMissions } from "@/lib/game/missions";
import { frameClass, readShopSettings } from "@/lib/shop";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  syncMissions(user.id);
  const claimable = claimableCount(user.id);
  const shop = readShopSettings(user.settings);

  return (
    <AppFrame
      user={{
        username: user.username,
        avatar: user.avatar,
        level: user.level,
        experience: user.experience,
        pokecoins: user.pokecoins,
        isAdmin: user.isAdmin,
      }}
      claimable={claimable}
      frame={frameClass(shop.frame)}
    >
      {children}
    </AppFrame>
  );
}
