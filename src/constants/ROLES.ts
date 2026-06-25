export const ROLES = {
  super_admin: 'super_admin',
  admin: 'admin',
  campaign_manager: 'campaign_manager',
  talent: 'talent',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  campaign_manager: 'Campaign Manager',
  talent: 'Talent',
}

export const ALL_ROLES: ReadonlyArray<Role> = [
  ROLES.super_admin,
  ROLES.admin,
  ROLES.campaign_manager,
  ROLES.talent,
]

export const ADMIN_ROLES: ReadonlyArray<Role> = [ROLES.super_admin, ROLES.admin]

export const SUPER_ADMIN_ONLY: ReadonlyArray<Role> = [ROLES.super_admin]

// Talent portal is gated to this single role.
export const TALENT_ONLY: ReadonlyArray<Role> = [ROLES.talent]

// Every internal (non-talent) role — admins + campaign managers. Used for
// the platform nav items that talent users must not see.
export const STAFF_ROLES: ReadonlyArray<Role> = [
  ROLES.super_admin,
  ROLES.admin,
  ROLES.campaign_manager,
]
