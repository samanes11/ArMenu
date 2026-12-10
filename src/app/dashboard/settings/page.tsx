import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { DEFAULT_THEME, isPresetKey, type ThemeColors } from "@/lib/theme";
import { SettingsForm } from "./settings-form";
import { PresetPicker } from "./preset-picker";
import { HomeTemplatePicker } from "./home-template-picker";

export default async function SettingsPage() {
  const session = await getSession();
  await connectDB();
  const restaurant = await Restaurant.findById(session!.restaurantId).lean();
  if (!restaurant) return null;

  const theme = { ...DEFAULT_THEME } as ThemeColors;
  const r = restaurant as unknown as Record<string, string | undefined>;
  for (const key of Object.keys(DEFAULT_THEME) as (keyof ThemeColors)[])
    if (r[key]) theme[key] = r[key]!;

  return (
    <div className="flex flex-wrap items-start gap-6">
      <SettingsForm
        name={restaurant.name}
        description={restaurant.description}
        phone={restaurant.phone || ""}
        address={restaurant.address || ""}
        logoUrl={restaurant.logoUrl || ""}
        currency={restaurant.currency}
        qrTargetUrl={restaurant.qrTargetUrl || ""}
      />
      <PresetPicker
        active={
          r.themePreset && isPresetKey(r.themePreset) ? r.themePreset : "green"
        }
        theme={theme}
      />
      <HomeTemplatePicker
        active={
          r.homeTemplate === "splash" || r.homeTemplate === "petals"
            ? r.homeTemplate
            : "classic"
        }
      />
    </div>
  );
}
