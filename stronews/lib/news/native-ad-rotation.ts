export const nativeBannerProviders = ["adsterra", "mondiad", "adstork"] as const;

export type NativeBannerProvider = (typeof nativeBannerProviders)[number];

export const nativeBannerTurnMs = 60_000;

export function getApprovedNativeBannerProviders(): NativeBannerProvider[] {
  const setting = process.env.NATIVE_AD_ROTATION_PROVIDERS;
  if (setting === undefined) return [...nativeBannerProviders];
  const configured = setting.split(",").map((name) => name.trim());
  return [...new Set(configured.filter(
    (name): name is NativeBannerProvider => nativeBannerProviders.some((provider) => provider === name),
  ))];
}

export function nextNativeBannerProvider(
  providers: readonly NativeBannerProvider[],
  current: string | null,
) {
  return providers[(providers.findIndex((provider) => provider === current) + 1) % providers.length];
}
