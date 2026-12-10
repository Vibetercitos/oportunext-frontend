import { skillSuggestions } from '../../model/profile'
import { normalize } from './text'

type SkillLabel = (typeof skillSuggestions)[number]

/**
 * How each skill of the profile catalog shows up in a CV. The label itself is
 * always a variant; these are the synonyms, related roles and tools. Matching
 * is fuzzy (Jaro-Winkler), so plurals, genders and typos need no entry.
 */
const VARIANTS: Record<SkillLabel, string[]> = {
  Enseñanza: ['docente', 'docencia', 'profesor', 'profesora', 'enseñar', 'clases', 'pedagogía', 'educador', 'educadora', 'dictado de clases'],
  Tutoría: ['tutor', 'tutora', 'reforzamiento', 'refuerzo escolar', 'asesoría académica', 'mentoría', 'mentor'],
  'Trabajo con niños': ['niños', 'niñas', 'infantil', 'infancia', 'niñez', 'menores', 'escolares'],
  'Trabajo con adultos mayores': ['adultos mayores', 'adulto mayor', 'tercera edad', 'personas mayores', 'asilo', 'geriátrico'],
  'Lectura en voz alta': ['cuentacuentos', 'cuentos', 'animación a la lectura', 'plan lector', 'lectura'],
  Comunicación: ['comunicaciones', 'comunicación asertiva', 'relaciones públicas', 'periodismo'],
  Oratoria: ['hablar en público', 'exposiciones', 'debate', 'conferencista', 'ponente', 'presentaciones orales'],
  Redacción: ['redactor', 'redactora', 'copywriting', 'escritura', 'artículos', 'informes', 'corrección de estilo'],
  Traducción: ['traductor', 'traductora', 'intérprete', 'interpretación', 'subtitulado'],
  Idiomas: ['inglés', 'francés', 'portugués', 'alemán', 'italiano', 'quechua', 'aimara', 'chino mandarín', 'bilingüe'],
  'Primeros auxilios': ['rcp', 'reanimación', 'socorrismo', 'emergencias', 'brigadista', 'enfermería'],
  Nutrición: ['nutricionista', 'dietética', 'alimentación saludable', 'seguridad alimentaria'],
  Psicología: ['psicólogo', 'psicóloga', 'salud mental', 'consejería', 'apoyo emocional', 'contención emocional'],
  'Trabajo social': ['trabajadora social', 'trabajador social', 'intervención social', 'proyección social', 'comunidades vulnerables'],
  'Organización de eventos': ['eventos', 'logística', 'producción de eventos', 'ferias', 'congresos', 'protocolo'],
  Liderazgo: ['líder', 'coordinador', 'coordinadora', 'jefe de equipo', 'delegado', 'presidente', 'dirigir'],
  'Trabajo en equipo': ['colaborativo', 'colaboración', 'equipos multidisciplinarios', 'trabajo colaborativo'],
  'Recaudación de fondos': ['fundraising', 'colectas', 'donaciones', 'captación de fondos', 'crowdfunding', 'rifas'],
  'Marketing digital': ['marketing', 'seo', 'sem', 'google ads', 'email marketing', 'publicidad digital'],
  'Redes sociales': ['community manager', 'instagram', 'facebook', 'tiktok', 'linkedin', 'gestión de redes'],
  Fotografía: ['fotógrafo', 'fotógrafa', 'lightroom', 'fotografía de eventos'],
  'Edición de video': ['premiere', 'after effects', 'davinci resolve', 'capcut', 'videos', 'audiovisual', 'montaje'],
  'Diseño gráfico': ['diseñador gráfico', 'diseñadora gráfica', 'photoshop', 'illustrator', 'figma', 'diseño', 'branding'],
  Canva: [],
  Programación: [
    'programador', 'programadora', 'desarrollo de software', 'desarrollador', 'desarrolladora', 'python', 'java',
    'javascript', 'typescript', 'react', 'node.js', 'c++', 'sql', 'html', 'css', 'git', 'desarrollo web',
  ],
  'Soporte técnico': ['soporte ti', 'mesa de ayuda', 'help desk', 'mantenimiento de computadoras', 'redes informáticas', 'ofimática'],
  Contabilidad: ['contador', 'contadora', 'contable', 'tributación', 'finanzas', 'estados financieros'],
  Administración: ['administrador', 'administradora', 'gestión administrativa', 'gestión de proyectos', 'asistente administrativo', 'excel'],
  Cocina: ['cocinero', 'cocinera', 'gastronomía', 'chef', 'ollas comunes', 'comedor popular', 'repostería'],
  Jardinería: ['jardinero', 'huertos', 'biohuertos', 'agricultura urbana', 'paisajismo', 'reforestación'],
  Construcción: ['albañilería', 'carpintería', 'obras', 'ingeniería civil', 'techo', 'gasfitería'],
  Manualidades: ['artesanía', 'tejido', 'origami', 'reciclaje creativo', 'bisutería'],
  Música: ['músico', 'guitarra', 'piano', 'canto', 'coro', 'violín', 'percusión'],
  Arte: ['artista', 'pintura', 'dibujo', 'teatro', 'danza', 'murales', 'artes plásticas'],
  Deporte: ['deportes', 'fútbol', 'vóley', 'básquet', 'natación', 'entrenador deportivo', 'atletismo'],
  'Medio ambiente': ['ambiental', 'ecología', 'sostenibilidad', 'cambio climático', 'conservación', 'educación ambiental'],
  Reciclaje: ['residuos sólidos', 'segregación', 'economía circular', 'limpieza de playas'],
  'Cuidado de animales': ['animales', 'veterinaria', 'albergue', 'rescate animal', 'mascotas', 'adopción de mascotas'],
  'Manejo de vehículo': ['licencia de conducir', 'brevete', 'conductor', 'chofer', 'manejo'],
}

export interface CatalogVariant {
  skill: SkillLabel
  /** Variant text as written in the catalog. */
  text: string
  /** Normalized tokens of the variant. */
  tokens: string[]
}

export const CATALOG_VARIANTS: CatalogVariant[] = skillSuggestions.flatMap((skill) =>
  [skill, ...VARIANTS[skill]].map((text) => ({ skill, text, tokens: normalize(text).split(/\s+/) })),
)
