import { Link } from 'react-router'
import { LEGAL_CONTACT, ROUTES } from '@/shared/config'
import { LegalLayout } from './LegalLayout'

const MAIL = LEGAL_CONTACT.email

/** Terms of use of oXtunity for volunteers, organizations and visitors. */
export function TermsPage() {
  return (
    <LegalLayout
      title="Términos y condiciones"
      intro={
        <p>
          Estos términos regulan el uso de oXtunity. Al crear una cuenta o usar el sitio los aceptas. Si no estás de
          acuerdo, no uses el servicio.
        </p>
      }
    >
      <section>
        <h2>1. Qué es oXtunity</h2>
        <p>
          oXtunity es una plataforma gratuita que reúne oportunidades para estudiantes y jóvenes profesionales:
          voluntariados, becas, programas y otras convocatorias. Las organizaciones publican sus oportunidades y los
          usuarios las encuentran y postulan. Algunas oportunidades las reunimos de sus fuentes oficiales públicas y te
          enlazamos a ellas.
        </p>
        <p>
          oXtunity es un intermediario: no organiza las oportunidades, no selecciona a los postulantes y no garantiza que
          seas aceptado. Cada organización o institución decide sus requisitos y resultados.
        </p>
      </section>

      <section>
        <h2>2. Tu cuenta</h2>
        <ul>
          <li>Debes ser mayor de 18 años o contar con el consentimiento de tus padres o tutores.</li>
          <li>Los datos de tu cuenta y de tu perfil deben ser verdaderos y estar actualizados.</li>
          <li>Tu cuenta es personal. Cuida tu contraseña y avísanos si sospechas un acceso indebido.</li>
          <li>Puedes eliminar tu cuenta cuando quieras escribiendo a <a href={`mailto:${MAIL}`} className="font-semibold text-brand-deep underline">{MAIL}</a>.</li>
        </ul>
      </section>

      <section>
        <h2>3. Organizaciones</h2>
        <ul>
          <li>Solo las organizaciones verificadas por oXtunity pueden publicar oportunidades.</li>
          <li>Lo que publican debe ser real, legal y gratuito para el postulante: no se permite cobrar por postular ni pedir pagos o datos bancarios.</li>
          <li>Los datos de los postulantes solo pueden usarse para evaluar esa postulación y deben tratarse conforme a la Ley N.º 29733.</li>
        </ul>
      </section>

      <section>
        <h2>4. Usos prohibidos</h2>
        <ul>
          <li>Publicar información falsa, engañosa, discriminatoria u ofensiva.</li>
          <li>Suplantar a otra persona u organización.</li>
          <li>Extraer datos de otros usuarios, enviar spam o usar la plataforma para fines comerciales no autorizados.</li>
          <li>Intentar vulnerar la seguridad del sitio o sobrecargarlo con peticiones automatizadas.</li>
        </ul>
        <p>
          Si ves una oportunidad sospechosa, denúnciala desde su detalle. Podemos retirar contenido y suspender cuentas
          que incumplan estos términos.
        </p>
      </section>

      <section>
        <h2>5. Oportunidades de terceros</h2>
        <p>
          Hacemos lo posible por mantener la información correcta y vigente, pero las bases, fechas y requisitos los
          define cada institución y pueden cambiar. Verifica siempre la convocatoria oficial antes de postular. No somos
          responsables por decisiones, cambios o contenidos de sitios de terceros.
        </p>
      </section>

      <section>
        <h2>6. Propiedad intelectual</h2>
        <p>
          La marca oXtunity, su logo y el diseño del sitio son de sus titulares. El contenido que subes (perfil, CV,
          fotos) sigue siendo tuyo; nos autorizas a usarlo solo para prestarte el servicio.
        </p>
      </section>

      <section>
        <h2>7. Disponibilidad y responsabilidad</h2>
        <p>
          Ofrecemos el servicio «tal cual» y podemos modificarlo o interrumpirlo para mejorarlo. Respondemos por los daños
          causados por dolo o culpa grave conforme a la ley peruana.
        </p>
      </section>

      <section>
        <h2>8. Datos personales</h2>
        <p>
          El tratamiento de tus datos se rige por nuestra{' '}
          <Link to={ROUTES.privacy} className="font-semibold text-brand-deep underline">Política de privacidad</Link>.
        </p>
      </section>

      <section>
        <h2>9. Cambios y ley aplicable</h2>
        <p>
          Podemos actualizar estos términos; si el cambio es relevante te avisaremos antes de que entre en vigor. Se rigen
          por las leyes de la República del Perú. Consultas: <a href={`mailto:${MAIL}`} className="font-semibold text-brand-deep underline">{MAIL}</a>.
        </p>
      </section>
    </LegalLayout>
  )
}
