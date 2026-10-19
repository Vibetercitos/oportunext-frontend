import { setupWorker } from 'msw/browser'
import { createApplicationsBackend } from '@test/msw/applications-backend'
import { createIdentityBackend } from '@test/msw/identity-backend'
import { createProfileBackend } from '@test/msw/profile-backend'

export async function enableDevMocks() {
  const identity = createIdentityBackend()
  const profile = createProfileBackend()
  const applications = createApplicationsBackend()

  // Add default demo accounts
  identity.addUser({
    email: 'voluntario@test.com',
    role: 'volunteer',
    password: 'contrasena-segura',
  })

  identity.addUser({
    email: 'gestor@test.com',
    role: 'manager',
    password: 'contrasena-segura',
    organization: { id: 'org-1', name: 'Casa de la Juventud' },
  })

  identity.addUser({
    email: 'admin@test.com',
    role: 'admin',
    password: 'contrasena-segura',
  })

  // Pre-populate profile
  profile.setProfile({
    firstName: 'Ana',
    lastName: 'Torres',
    documentType: 'DNI',
    documentNumber: '71234567',
    birthDate: '1998-05-12',
    department: 'Cusco',
    province: 'Cusco',
    district: 'Santiago',
    profilePhotoUrl: 'https://cdn.test/photo.jpg',
    skills: [
      { label: 'Lectura en voz alta', source: 'catalog' },
      { label: 'Acompañamiento escolar', source: 'catalog' },
    ],
    interests: ['educacion', 'cultura'],
    experience: '2 años en voluntariados de alfabetización y talleres para niños',
    bio: 'Apasionada por fomentar la lectura y la educación en niños de mi comunidad.',
    availability: 'flexible',
    hasCv: true,
  })

  // Pre-populate applications
  applications.addPostulacion({
    id: 'post-1',
    convocatoriaId: 'conv-1',
    convocatoriaTitulo: 'Taller de lectura para niños',
    organizacionNombre: 'Casa de la Juventud',
    modalidad: 'Presencial',
    estado: 'enviada',
    fechaPostulacion: new Date().toISOString(),
  })

  applications.setPostulantes('conv-1', [
    {
      id: 'prof-ana',
      voluntarioId: 'user-1',
      postulacionId: 'post-1',
      estado: 'enviada',
      fechaPostulacion: new Date().toISOString(),
      firstName: 'Ana',
      lastName: 'Torres',
      email: 'voluntario@test.com',
      documentType: 'DNI',
      documentNumber: '71234567',
      birthDate: '1998-05-12',
      department: 'Cusco',
      province: 'Cusco',
      district: 'Santiago',
      skills: [
        { label: 'Lectura en voz alta', source: 'catalog' },
        { label: 'Acompañamiento escolar', source: 'catalog' },
      ],
      interests: ['educacion', 'cultura'],
      experience: '2 años en voluntariados de alfabetización',
      bio: 'Apasionada por fomentar la lectura y la educación.',
      availability: 'flexible',
      cvUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      hasCv: true,
    },
  ])

  const worker = setupWorker(
    ...identity.handlers,
    ...profile.handlers,
    ...applications.handlers,
  )

  await worker.start({
    onUnhandledRequest: 'bypass',
  })
}
