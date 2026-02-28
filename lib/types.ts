export interface User {
  id: string
  username: string
  code: string
  email?: string
  createdAt: string
}

export type SectionStatus = 'available' | 'selected' | 'completed'
export type DivisionType = '30-juz' | '60-hizb' | 'custom'

export interface Section {
  id: number
  title: string
  description?: string
  status: SectionStatus
  assignedTo?: string
  assignedToId?: string
  completedAt?: string
}

export interface Khatmah {
  id: string
  name: string
  code: string
  creatorId: string
  creatorName: string
  isPublic: boolean
  divisionType: DivisionType
  sections: Section[]
  createdAt: string
  completedAt?: string
}
