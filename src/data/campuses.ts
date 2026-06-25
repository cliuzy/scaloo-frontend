import type { GeoZone } from '#/constants/GEO_ZONES'

export interface Campus {
  id: string
  name: string
  state: string
  zone: GeoZone
}

export const MOCK_CAMPUSES: ReadonlyArray<Campus> = [
  { id: 'c-unilag', name: 'University of Lagos', state: 'Lagos', zone: 'SW' },
  { id: 'c-ui', name: 'University of Ibadan', state: 'Oyo', zone: 'SW' },
  {
    id: 'c-oau',
    name: 'Obafemi Awolowo University',
    state: 'Osun',
    zone: 'SW',
  },
  { id: 'c-lasu', name: 'Lagos State University', state: 'Lagos', zone: 'SW' },
  { id: 'c-cu', name: 'Covenant University', state: 'Ogun', zone: 'SW' },
  { id: 'c-abu', name: 'Ahmadu Bello University', state: 'Kaduna', zone: 'NW' },
  { id: 'c-buk', name: 'Bayero University Kano', state: 'Kano', zone: 'NW' },
  {
    id: 'c-unilorin',
    name: 'University of Ilorin',
    state: 'Kwara',
    zone: 'NC',
  },
  {
    id: 'c-unn',
    name: 'University of Nigeria Nsukka',
    state: 'Enugu',
    zone: 'SE',
  },
  {
    id: 'c-uniport',
    name: 'University of Port Harcourt',
    state: 'Rivers',
    zone: 'SS',
  },
  { id: 'c-uniben', name: 'University of Benin', state: 'Edo', zone: 'SS' },
  {
    id: 'c-unical',
    name: 'University of Calabar',
    state: 'Cross River',
    zone: 'SS',
  },
  {
    id: 'c-unimaid',
    name: 'University of Maiduguri',
    state: 'Borno',
    zone: 'NE',
  },
  { id: 'c-unijos', name: 'University of Jos', state: 'Plateau', zone: 'NC' },
  {
    id: 'c-futa',
    name: 'Federal University of Technology Akure',
    state: 'Ondo',
    zone: 'SW',
  },
]
