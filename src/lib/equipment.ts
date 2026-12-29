export const EQUIPMENT_TIERS = ["none", "dumbbells", "home"] as const;

export type EquipmentTier = (typeof EQUIPMENT_TIERS)[number];

/** Each tier can do everything the tiers below it can. */
const TIER_RANK: Record<EquipmentTier, number> = { none: 0, dumbbells: 1, home: 2 };

export const EQUIPMENT_OPTIONS: { value: EquipmentTier; name: string; note: string }[] = [
  {
    value: "none",
    name: "No equipment",
    note: "Bodyweight only — workout anywhere without equipment.",
  },
  {
    value: "dumbbells",
    name: "Dumbbells only",
    note: "A pair of dumbbells and floor space. No bench or pull-up bar needed.",
  },
  {
    value: "home",
    name: "Home gym",
    note: "Dumbbells, bands, pull-up bar, bench, and basic equipment.",
  },
];

export function isEquipmentTier(value: unknown): value is EquipmentTier {
  return EQUIPMENT_TIERS.some((tier) => tier === value);
}

export function tierMeets(tier: EquipmentTier, minimum: EquipmentTier): boolean {
  return TIER_RANK[tier] >= TIER_RANK[minimum];
}
