export const documentTypes = [
  { value: 'dni', label: 'DNI' },
  { value: 'carnet_extranjeria', label: 'Carné de extranjería' },
  { value: 'pasaporte', label: 'Pasaporte' },
] as const

export const availabilityOptions = [
  { value: 'weekday_mornings', label: 'Lunes a viernes por la mañana' },
  { value: 'weekday_afternoons', label: 'Lunes a viernes por la tarde' },
  { value: 'weekday_evenings', label: 'Lunes a viernes por la noche' },
  { value: 'weekends', label: 'Fines de semana' },
  { value: 'flexible', label: 'Horario flexible' },
] as const

export const interestOptions = [
  { value: 'educacion', label: 'Educación' },
  { value: 'medio_ambiente', label: 'Medio ambiente' },
  { value: 'salud', label: 'Salud' },
  { value: 'cultura', label: 'Cultura' },
  { value: 'alimentacion', label: 'Alimentación' },
] as const

export const skillSuggestions = [
  'Enseñanza',
  'Tutoría',
  'Trabajo con niños',
  'Trabajo con adultos mayores',
  'Lectura en voz alta',
  'Comunicación',
  'Oratoria',
  'Redacción',
  'Traducción',
  'Idiomas',
  'Primeros auxilios',
  'Nutrición',
  'Psicología',
  'Trabajo social',
  'Organización de eventos',
  'Liderazgo',
  'Trabajo en equipo',
  'Recaudación de fondos',
  'Marketing digital',
  'Redes sociales',
  'Fotografía',
  'Edición de video',
  'Diseño gráfico',
  'Canva',
  'Programación',
  'Soporte técnico',
  'Contabilidad',
  'Administración',
  'Cocina',
  'Jardinería',
  'Construcción',
  'Manualidades',
  'Música',
  'Arte',
  'Deporte',
  'Medio ambiente',
  'Reciclaje',
  'Cuidado de animales',
  'Manejo de vehículo',
] as const

export type DocumentType = (typeof documentTypes)[number]['value']
export type AvailabilityOption = (typeof availabilityOptions)[number]['value']
export type SkillSource = 'catalog' | 'free_text'
export type MissingProfileField =
  | 'firstName'
  | 'lastName'
  | 'documentType'
  | 'documentNumber'
  | 'birthDate'
  | 'location'
  | 'profilePhoto'
  | 'skills'
  | 'interests'
  | 'experience'
  | 'bio'
  | 'availability'

export interface ProfileSkill {
  label: string
  source: SkillSource
}

export interface VolunteerProfile {
  id: string | null
  userId: string
  firstName: string | null
  lastName: string | null
  documentType: DocumentType | null
  documentNumber: string | null
  birthDate: string | null
  department: string | null
  province: string | null
  district: string | null
  profilePhotoUrl: string | null
  bannerPhotoUrl: string | null
  galleryPhotoUrls: string[]
  skills: ProfileSkill[]
  interests: string[]
  experience: string | null
  bio: string | null
  availability: AvailabilityOption | null
  hasCv: boolean
  isComplete: boolean
  missingFields: MissingProfileField[]
}

export interface SaveProfilePayload {
  firstName: string
  lastName: string
  documentType: DocumentType
  documentNumber: string
  birthDate?: string | null
  department?: string | null
  province?: string | null
  district?: string | null
  skills?: ProfileSkill[]
  interests?: string[]
  experience?: string | null
  bio?: string | null
  availability?: AvailabilityOption | null
}

export const missingProfileLabels: Record<MissingProfileField, string> = {
  firstName: 'nombres',
  lastName: 'apellidos',
  documentType: 'tipo de documento',
  documentNumber: 'número de documento',
  birthDate: 'fecha de nacimiento',
  location: 'ubicación',
  profilePhoto: 'foto de perfil',
  skills: 'habilidades',
  interests: 'intereses',
  experience: 'experiencia',
  bio: 'bio',
  availability: 'disponibilidad',
}
