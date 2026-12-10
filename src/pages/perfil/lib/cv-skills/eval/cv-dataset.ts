/**
 * Evaluation set for "skills from the CV". SYNTHETIC: these CVs were written for
 * the evaluation, with the style of real CVs of Peruvian university students,
 * and labeled by hand with the catalog skills a reviewer would assign. Replace
 * or extend them with the team's CVs (with their permission), keeping the same
 * shape: the plain text of the PDF and the expected skills.
 */
export interface LabeledCv {
  id: string
  text: string
  expected: string[]
}

export const CV_DATASET: LabeledCv[] = [
  {
    id: 'cv-01-sistemas',
    text: `LUIS RAMÍREZ QUISPE
Estudiante de Ingeniería de Sistemas – UNMSM (8vo ciclo)
PERFIL
Desarrollador en formación con interés en tecnología con impacto social.
EXPERIENCIA
Practicante de desarrollo web – Startup EduTech (2025 – actualidad)
• Desarrollo de componentes en React y TypeScript.
• Mantenimiento de una API en Node.js y consultas SQL.
Voluntario – Programa "Chicas en Tecnología" (2024)
• Dicté talleres de programación en Python para escolares de secundaria.
HABILIDADES
Python, JavaScript, Git, HTML, CSS. Trabajo en equipo.
IDIOMAS
Inglés intermedio (B1).`,
    expected: ['Programación', 'Enseñanza', 'Trabajo con niños', 'Trabajo en equipo', 'Idiomas'],
  },
  {
    id: 'cv-02-educacion',
    text: `MARÍA FERNANDA TORRES
Estudiante de Educación Primaria – Universidad Nacional de Educación
EXPERIENCIA
Profesora de reforzamiento escolar – Academia Pre (2024 – 2025)
Clases de matemática y comunicación para niños de 6 a 11 años.
Voluntaria en biblioteca comunal – Villa El Salvador
Animación a la lectura y cuentacuentos los sábados.
OTROS
Manejo de Canva para materiales didácticos. Facilidad para hablar en público.`,
    expected: ['Enseñanza', 'Tutoría', 'Trabajo con niños', 'Lectura en voz alta', 'Canva', 'Oratoria'],
  },
  {
    id: 'cv-03-psicologia',
    text: `ANDREA SALAZAR VEGA
Bachiller en Psicología – PUCP
EXPERIENCIA
Practicante de psicología clínica – Centro de Salud Mental Comunitario (2025)
Acompañamiento y contención emocional a pacientes; talleres grupales.
Voluntaria – Línea de apoyo emocional universitaria (2023 – 2024)
FORMACIÓN COMPLEMENTARIA
Curso de primeros auxilios psicológicos. Certificación en RCP básico.
COMPETENCIAS
Escucha activa, empatía, trabajo colaborativo.`,
    expected: ['Psicología', 'Primeros auxilios', 'Trabajo en equipo'],
  },
  {
    id: 'cv-04-comunicaciones',
    text: `DIEGO HUAMÁN ROJAS
Estudiante de Ciencias de la Comunicación – Universidad de Lima
EXPERIENCIA
Community manager – ONG Manos Unidas (2025)
Gestión de redes sociales (Instagram, Facebook y TikTok) y campañas de donaciones.
Asistente de producción audiovisual – Canal universitario
Grabación y edición de video en Premiere y After Effects. Fotografía de eventos.
HERRAMIENTAS
Photoshop, Illustrator, Canva, Lightroom.`,
    expected: ['Redes sociales', 'Recaudación de fondos', 'Edición de video', 'Fotografía', 'Diseño gráfico', 'Canva', 'Comunicación'],
  },
  {
    id: 'cv-05-enfermeria',
    text: `ROSA CCAHUANA MAMANI
Estudiante de Enfermería – Universidad Nacional San Antonio Abad del Cusco
EXPERIENCIA
Internado en el Hospital Regional (2025): atención a adultos mayores en el área de geriatría.
Brigadista voluntaria – Defensa Civil (2023 – actualidad): respuesta a emergencias y simulacros.
IDIOMAS
Quechua (nativo), español, inglés básico.`,
    expected: ['Primeros auxilios', 'Trabajo con adultos mayores', 'Idiomas'],
  },
  {
    id: 'cv-06-ambiental',
    text: `JORGE PAREDES LUNA
Estudiante de Ingeniería Ambiental – Universidad Agraria La Molina
EXPERIENCIA
Voluntario – Proyecto de reforestación en Lomas de Lúcumo (2024)
Voluntario – Campañas de limpieza de playas y segregación de residuos sólidos (2023 – 2025)
Practicante – Municipalidad de San Borja, área de gestión ambiental: educación ambiental en colegios.
INTERESES
Cambio climático, economía circular, biohuertos urbanos.`,
    expected: ['Medio ambiente', 'Reciclaje', 'Jardinería', 'Trabajo con niños'],
  },
  {
    id: 'cv-07-contabilidad',
    text: `KAREN LÓPEZ DÍAZ
Estudiante de Contabilidad – Universidad San Martín de Porres
EXPERIENCIA
Asistente contable – Estudio Contable Díaz & Asociados (2024 – actualidad)
Registro de compras y ventas, declaraciones tributarias y estados financieros.
Tesorera – Centro de estudiantes de la facultad (2023)
CONOCIMIENTOS
Excel avanzado, SAP básico. Trabajo en equipo y liderazgo.`,
    expected: ['Contabilidad', 'Administración', 'Trabajo en equipo', 'Liderazgo'],
  },
  {
    id: 'cv-08-gastronomia',
    text: `CARLOS MENDOZA FLORES
Técnico en Gastronomía – Instituto Le Cordon Bleu Perú
EXPERIENCIA
Cocinero – Restaurante El Señorío (2023 – 2025)
Voluntario – Olla común "Virgen de Fátima", San Juan de Lurigancho
Preparación de menús para 200 personas y talleres de alimentación saludable.
OTROS
Repostería y panadería. Licencia de conducir A-I.`,
    expected: ['Cocina', 'Nutrición', 'Manejo de vehículo'],
  },
  {
    id: 'cv-09-veterinaria',
    text: `VALERIA CHÁVEZ SOTO
Estudiante de Medicina Veterinaria – Universidad Cayetano Heredia
EXPERIENCIA
Voluntaria – Albergue de rescate animal "Patitas" (2022 – actualidad)
Cuidado de perros y gatos, campañas de adopción de mascotas y esterilización.
Organización de eventos de recaudación: ferias y rifas benéficas.
HABILIDADES
Fotografía de mascotas para redes sociales.`,
    expected: ['Cuidado de animales', 'Organización de eventos', 'Recaudación de fondos', 'Fotografía', 'Redes sociales'],
  },
  {
    id: 'cv-10-traduccion',
    text: `SOFÍA BENAVIDES RUIZ
Estudiante de Traducción e Interpretación – UPC
EXPERIENCIA
Traductora freelance inglés–español (2024 – actualidad): artículos académicos y subtitulado.
Intérprete voluntaria – Congreso Internacional de Juventudes (2025)
IDIOMAS
Inglés avanzado (C1), francés intermedio, portugués básico.
OTROS
Redacción y corrección de estilo.`,
    expected: ['Traducción', 'Idiomas', 'Redacción'],
  },
  {
    id: 'cv-11-musica',
    text: `ÁLVARO GUTIÉRREZ PINEDA
Estudiante de Música – Universidad Nacional de Música
EXPERIENCIA
Profesor de guitarra y canto – Escuela municipal de artes (2024 – 2025)
Director del coro infantil de la parroquia San José.
Voluntario – Orquesta comunitaria Sinfonía por el Perú.
OTROS
Piano intermedio. Teatro y danza folclórica.`,
    expected: ['Música', 'Enseñanza', 'Trabajo con niños', 'Arte', 'Liderazgo'],
  },
  {
    id: 'cv-12-civil',
    text: `RENZO CASTILLO ÑAUPA
Estudiante de Ingeniería Civil – Universidad Nacional de Ingeniería
EXPERIENCIA
Practicante de obras – Constructora Andina (2025): supervisión de albañilería y encofrado.
Voluntario – TECHO Perú (2023 – 2024): construcción de viviendas de emergencia.
Coordinador de cuadrilla de 10 voluntarios.
SOFTWARE
AutoCAD, Revit, Excel.`,
    expected: ['Construcción', 'Liderazgo', 'Administración'],
  },
  {
    id: 'cv-13-marketing',
    text: `CAMILA ORTIZ REYES
Estudiante de Marketing – Universidad del Pacífico
EXPERIENCIA
Practicante de marketing digital – Agencia Pixel (2025): campañas en Google Ads, SEO y email marketing.
Voluntaria – Fundación Sonrisas: estrategia de redes sociales y campañas de captación de fondos.
HABILIDADES
Copywriting, Canva, Figma. Presentaciones orales ante clientes.`,
    expected: ['Marketing digital', 'Redes sociales', 'Recaudación de fondos', 'Redacción', 'Canva', 'Diseño gráfico', 'Oratoria'],
  },
  {
    id: 'cv-14-trabajo-social',
    text: `MILAGROS QUISPE HUARANGA
Bachiller en Trabajo Social – UNMSM
EXPERIENCIA
Trabajadora social practicante – Centro de Atención Residencial para adultos mayores (2025)
Promotora – Programa de proyección social en comunidades vulnerables de Ate (2023 – 2024)
Talleres con niños y familias sobre prevención de violencia.
COMPETENCIAS
Comunicación asertiva, liderazgo, trabajo en equipo.`,
    expected: ['Trabajo social', 'Trabajo con adultos mayores', 'Trabajo con niños', 'Comunicación', 'Liderazgo', 'Trabajo en equipo'],
  },
  {
    id: 'cv-15-soporte',
    text: `BRUNO ALVARADO CRUZ
Técnico en Computación e Informática – SENATI
EXPERIENCIA
Soporte técnico – Mesa de ayuda, Colegio Santa Rosa (2024 – actualidad)
Mantenimiento de computadoras, instalación de redes informáticas y ofimática.
Voluntario – Programa de alfabetización digital para adultos mayores.
CONOCIMIENTOS
Windows, Linux, Excel.`,
    expected: ['Soporte técnico', 'Trabajo con adultos mayores', 'Enseñanza', 'Administración'],
  },
  {
    id: 'cv-16-deporte',
    text: `FABIOLA ROMERO TELLO
Estudiante de Educación Física – Universidad Nacional Federico Villarreal
EXPERIENCIA
Entrenadora deportiva de vóley – Club Juvenil Los Olivos (2023 – actualidad)
Monitora de natación para niños en vacaciones útiles.
Organización de campeonatos interescolares.
CERTIFICACIONES
Primeros auxilios y RCP (Cruz Roja).`,
    expected: ['Deporte', 'Trabajo con niños', 'Organización de eventos', 'Primeros auxilios', 'Enseñanza'],
  },
  {
    id: 'cv-17-derecho',
    text: `SEBASTIÁN VARGAS LEÓN
Estudiante de Derecho – Universidad de Piura
EXPERIENCIA
Asistente legal – Consultorio jurídico gratuito de la facultad (2024 – 2025)
Redacción de escritos e informes; orientación legal a familias de bajos recursos.
Miembro del equipo de debate de la universidad: finalista del torneo nacional.
Delegado de aula (2023).`,
    expected: ['Redacción', 'Oratoria', 'Liderazgo'],
  },
  {
    id: 'cv-18-arte',
    text: `LUCÍA FERNÁNDEZ AQUINO
Estudiante de Artes Plásticas – Escuela Nacional Superior de Bellas Artes
EXPERIENCIA
Muralista voluntaria – Proyecto "Colores para mi barrio", Barrios Altos (2024)
Talleres de pintura, dibujo y manualidades con material reciclado para escolares.
Diseño de afiches para campañas culturales.
OTROS
Artesanía en cerámica, tejido.`,
    expected: ['Arte', 'Manualidades', 'Trabajo con niños', 'Diseño gráfico', 'Enseñanza'],
  },
  {
    id: 'cv-19-administracion',
    text: `PAOLO ESPINOZA GUERRA
Estudiante de Administración de Empresas – Universidad ESAN
EXPERIENCIA
Asistente administrativo – ONG Futuro Verde (2025): gestión de proyectos y logística de eventos.
Presidente del club de emprendimiento (2024): lideré un equipo de 15 personas.
HABILIDADES
Excel avanzado, Power BI, inglés avanzado. Oratoria.`,
    expected: ['Administración', 'Organización de eventos', 'Liderazgo', 'Idiomas', 'Oratoria', 'Trabajo en equipo'],
  },
  {
    id: 'cv-20-nutricion',
    text: `GABRIELA MORALES INFANTE
Estudiante de Nutrición – Universidad Nacional Mayor de San Marcos
EXPERIENCIA
Practicante – Programa de seguridad alimentaria en comedores populares de Comas (2025)
Evaluación nutricional de niños menores de 5 años y sesiones demostrativas de cocina.
Voluntaria – Campañas de salud con Cruz Roja.
OTROS
Redacción de artículos de divulgación sobre alimentación saludable.`,
    expected: ['Nutrición', 'Trabajo con niños', 'Cocina', 'Redacción'],
  },
]
