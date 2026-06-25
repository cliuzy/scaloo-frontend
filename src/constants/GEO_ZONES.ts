export const GEO_ZONES = [
  { value: 'NW', label: 'NW — North West' },
  { value: 'NE', label: 'NE — North East' },
  { value: 'NC', label: 'NC — North Central' },
  { value: 'SW', label: 'SW — South West' },
  { value: 'SE', label: 'SE — South East' },
  { value: 'SS', label: 'SS — South South' },
] as const

export type GeoZone = (typeof GEO_ZONES)[number]['value']

export const GEO_ZONE_LABELS: Record<GeoZone, string> = {
  NW: 'NW — North West',
  NE: 'NE — North East',
  NC: 'NC — North Central',
  SW: 'SW — South West',
  SE: 'SE — South East',
  SS: 'SS — South South',
}
