export type Property = {
  id: number
  property_id: string
  name: string
  nom_code: string
  reservation_code: string
  company: 'vimex' | 'stella'
  owner_id: number | null
  owner_name: string | null
  owner_language: string | null
  is_active: boolean
  city: string
  address: string
  maps_link: string
}

export type OwnerOption = {
  id: number
  name: string
  language: string
}

export type PropertyForm = {
  name: string
  company: 'vimex' | 'stella'
  property_id: string
  nom_code: string
  reservation_code: string
  city: string
  address: string
  maps_link: string
  is_active: boolean
  owner: number | ''
}

export type DrawerMode = 'view' | 'create' | 'edit' | null
