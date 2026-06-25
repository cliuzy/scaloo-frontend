import type { GeoZone } from '#/constants/GEO_ZONES'

export interface NigerianState {
  value: string
  zone: GeoZone
}

// 36 states + FCT. Zone mapping follows the standard Nigerian geopolitical
// classification used by NPC + INEC.
export const NIGERIAN_STATES: ReadonlyArray<NigerianState> = [
  // North West
  { value: 'Jigawa', zone: 'NW' },
  { value: 'Kaduna', zone: 'NW' },
  { value: 'Kano', zone: 'NW' },
  { value: 'Katsina', zone: 'NW' },
  { value: 'Kebbi', zone: 'NW' },
  { value: 'Sokoto', zone: 'NW' },
  { value: 'Zamfara', zone: 'NW' },
  // North East
  { value: 'Adamawa', zone: 'NE' },
  { value: 'Bauchi', zone: 'NE' },
  { value: 'Borno', zone: 'NE' },
  { value: 'Gombe', zone: 'NE' },
  { value: 'Taraba', zone: 'NE' },
  { value: 'Yobe', zone: 'NE' },
  // North Central
  { value: 'Benue', zone: 'NC' },
  { value: 'FCT', zone: 'NC' },
  { value: 'Kogi', zone: 'NC' },
  { value: 'Kwara', zone: 'NC' },
  { value: 'Nasarawa', zone: 'NC' },
  { value: 'Niger', zone: 'NC' },
  { value: 'Plateau', zone: 'NC' },
  // South West
  { value: 'Ekiti', zone: 'SW' },
  { value: 'Lagos', zone: 'SW' },
  { value: 'Ogun', zone: 'SW' },
  { value: 'Ondo', zone: 'SW' },
  { value: 'Osun', zone: 'SW' },
  { value: 'Oyo', zone: 'SW' },
  // South East
  { value: 'Abia', zone: 'SE' },
  { value: 'Anambra', zone: 'SE' },
  { value: 'Ebonyi', zone: 'SE' },
  { value: 'Enugu', zone: 'SE' },
  { value: 'Imo', zone: 'SE' },
  // South South
  { value: 'Akwa Ibom', zone: 'SS' },
  { value: 'Bayelsa', zone: 'SS' },
  { value: 'Cross River', zone: 'SS' },
  { value: 'Delta', zone: 'SS' },
  { value: 'Edo', zone: 'SS' },
  { value: 'Rivers', zone: 'SS' },
]

export const STATE_TO_ZONE: Record<string, GeoZone> = Object.fromEntries(
  NIGERIAN_STATES.map((s) => [s.value, s.zone]),
)
