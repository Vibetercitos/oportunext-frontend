import { Link } from 'react-router'
import { LEGAL_CONTACT, LEGAL_OWNERS, ROUTES } from '@/shared/config'
import { LegalLayout } from './LegalLayout'

const MAIL = LEGAL_CONTACT.email

/**
 * Privacy policy: the information Ley N.º 29733 (art. 18) and its regulation
 * (D. S. N.º 016-2024-JUS) require before collecting personal data.
 */
export function PrivacyPage() {
  return (
    <LegalLayout
      title="Política de privacidad"
      intro={
        <p>
          En oXtunity tratamos tus datos personales para ayudarte a descubrir oportunidades y postular a ellas. Aquí te
          explicamos qué datos usamos, para qué, con quién los compartimos y cómo ejercer tus derechos, conforme a la Ley
          N.º 29733, Ley de Protección de Datos Personales, y su reglamento.
        </p>
      }
    >
      <section>
        <h2>1. Quién es responsable de tus datos</h2>
        <p>
          oXtunity es un proyecto desarrollado por estudiantes de la Universidad Nacional Mayor de San Marcos. Los
          responsables del banco de datos personales de usuarios, como personas naturales, son quienes lo desarrollan:
        </p>
        <ul>
          {LEGAL_OWNERS.map((owner) => (
            <li key={owner}>{owner}</li>
          ))}
        </ul>
        <p>
          Domicilio para notificaciones: {LEGAL_CONTACT.address}. La universidad es el lugar donde nace el proyecto, pero
          no es responsable del tratamiento de tus datos. Para cualquier consulta escríbenos a{' '}
          <a href={`mailto:${MAIL}`} className="font-semibold text-brand-deep underline">{MAIL}</a>.
        </p>
      </section>

      <section>
        <h2>2. Qué datos tratamos</h2>
        <ul>
          <li><strong>Datos de cuenta:</strong> nombres, apellidos, correo electrónico y contraseña (guardada cifrada; nadie del equipo puede leerla).</li>
          <li><strong>Datos de perfil</strong>, que completas tú: tipo y número de documento, fecha de nacimiento, departamento, provincia y distrito, presentación, experiencia, habilidades, causas de interés, disponibilidad, fotos y CV.</li>
          <li><strong>Datos de uso:</strong> tus postulaciones y su estado, las denuncias que envías, las oportunidades que te recomendamos y si las abriste, y registros técnicos de acceso (fecha, dirección IP y errores) para mantener el servicio seguro.</li>
          <li><strong>Ubicación del navegador</strong>, solo si activas «cerca de mí» y lo permites: se usa para ordenar los resultados en ese momento y no se guarda.</li>
        </ul>
        <p>No tratamos datos sensibles (salud, origen racial, opiniones políticas, creencias, vida sexual, datos biométricos). No los incluyas en tu perfil ni en tu CV.</p>
      </section>

      <section>
        <h2>3. Para qué los usamos</h2>
        <ul>
          <li>Crear y mantener tu cuenta, e identificarte al iniciar sesión.</li>
          <li>Mostrarte oportunidades y recomendarte las que se ajustan a tu perfil y ubicación. Las recomendaciones las calcula un algoritmo propio a partir de tus habilidades, intereses, horario y distrito; no toman decisiones por ti ni afectan tus postulaciones.</li>
          <li>Enviar tu postulación a la organización que publica la oportunidad y avisarte por correo cuando cambia de estado.</li>
          <li>Moderar el contenido (denuncias) y prevenir fraudes y abusos.</li>
          <li>Medir y mejorar el servicio con datos agregados, que no te identifican.</li>
        </ul>
        <p>No vendemos tus datos ni los usamos para publicidad de terceros.</p>
      </section>

      <section>
        <h2>4. Datos obligatorios y facultativos</h2>
        <p>
          Nombres, apellidos, correo y contraseña son obligatorios para crear tu cuenta. Los datos del perfil son
          facultativos, pero algunas organizaciones pueden necesitarlos para evaluar tu postulación: si no los completas,
          no podrás postular a esas oportunidades.
        </p>
      </section>

      <section>
        <h2>5. Con quién los compartimos</h2>
        <ul>
          <li><strong>Organizaciones a las que postulas:</strong> ven tu perfil y tu CV para evaluar tu postulación. Solo esas, y solo desde que postulas.</li>
          <li>
            <strong>Proveedores que nos prestan servicios</strong> (encargados del tratamiento), que solo pueden usar tus
            datos para darnos ese servicio: Railway (alojamiento de la aplicación y la base de datos), Cloudinary (fotos,
            imágenes y CV), Resend (envío de correos) y nuestro proveedor de monitoreo técnico (registros de errores, sin
            el contenido de tu perfil).
          </li>
          <li><strong>Autoridades</strong>, cuando una ley o una orden judicial nos obligue.</li>
        </ul>
      </section>

      <section>
        <h2>6. Transferencia internacional</h2>
        <p>
          Los proveedores del punto anterior tienen sus servidores fuera del Perú, principalmente en Estados Unidos. Al
          aceptar esta política consientes ese flujo transfronterizo. Elegimos proveedores que aplican medidas de
          seguridad y confidencialidad equivalentes a las que exige la ley peruana.
        </p>
      </section>

      <section>
        <h2>7. Cuánto tiempo los guardamos</h2>
        <p>
          Mientras tengas tu cuenta activa. Si la eliminas, borramos o anonimizamos tus datos en un plazo máximo de 30
          días, salvo los que debamos conservar por obligación legal o para atender un reclamo pendiente. Los registros
          técnicos se eliminan a los 90 días.
        </p>
      </section>

      <section>
        <h2>8. Tus derechos</h2>
        <p>
          Puedes ejercer en cualquier momento tus derechos de <strong>acceso, rectificación, cancelación y oposición</strong>{' '}
          (ARCO), así como revocar tu consentimiento, escribiendo a{' '}
          <a href={`mailto:${MAIL}`} className="font-semibold text-brand-deep underline">{MAIL}</a> desde el correo de tu
          cuenta. Te responderemos dentro de los plazos de ley. Muchos datos los puedes corregir tú mismo desde tu perfil.
        </p>
        <p>
          Si consideras que no atendimos tu solicitud, puedes presentar un reclamo ante la Autoridad Nacional de Protección
          de Datos Personales del Ministerio de Justicia y Derechos Humanos.
        </p>
      </section>

      <section>
        <h2>9. Edad mínima</h2>
        <p>
          oXtunity está dirigida a estudiantes y jóvenes profesionales mayores de 18 años. Si eres menor de edad, no
          crees una cuenta sin el consentimiento de tus padres o tutores.
        </p>
      </section>

      <section>
        <h2>10. Seguridad</h2>
        <p>
          Protegemos tus datos con conexiones cifradas (HTTPS), contraseñas cifradas, acceso restringido por rol, enlaces
          temporales para los CV y registro de las acciones de moderación. Ningún sistema es infalible: si detectamos un
          incidente que afecte tus datos, te lo comunicaremos.
        </p>
      </section>

      <section>
        <h2>11. Oportunidades de fuentes externas</h2>
        <p>
          Algunas oportunidades (becas, programas, convocatorias) las reunimos de sus fuentes oficiales públicas y te
          enlazamos a ellas. Cuando postulas en el sitio de otra institución, el tratamiento de tus datos lo rige la
          política de esa institución, no esta.
        </p>
      </section>

      <section>
        <h2>12. Cambios a esta política</h2>
        <p>
          Si cambiamos esta política de forma relevante te lo avisaremos y, cuando la ley lo exija, te pediremos de nuevo
          tu consentimiento. También puedes revisar los <Link to={ROUTES.terms} className="font-semibold text-brand-deep underline">Términos y condiciones</Link>.
        </p>
      </section>
    </LegalLayout>
  )
}
