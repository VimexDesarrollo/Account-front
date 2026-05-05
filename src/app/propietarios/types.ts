export type OwnerProperty = {
  id: number
  property_id: string
  name: string
  nom_code: string
  reservation_code: string
  company: string
  city: string
}

export type Owner = {
  id: number
  owner_id: string
  name: string
  email: string
  language: string
  nacionalidad: string
  rfc: string
  telefono: string
  notes: string
  properties: OwnerProperty[]
}
