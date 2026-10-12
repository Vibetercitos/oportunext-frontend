import type { PostulantePerfilView } from '@/entities/postulacion'
import { Badge, Button, Chip } from '@/shared/ui'

interface RevisarPostulanteModalProps {
  postulante: PostulantePerfilView | null
  open: boolean
  onClose: () => void
}

export function RevisarPostulanteModal({
  postulante,
  open,
  onClose,
}: RevisarPostulanteModalProps) {
  if (!open || !postulante) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-pop">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-3xl font-extrabold text-ink">
                {postulante.firstName} {postulante.lastName}
              </h2>
              <Badge tone="info">{postulante.estado}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">{postulante.email}</p>
          </div>

          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Información Personal y Ubicación */}
          <div className="grid gap-4 rounded-xl border border-line bg-paper p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="font-semibold text-faint">Documento de Identidad:</p>
              <p className="font-medium text-ink">
                {postulante.documentType || 'DNI'}: {postulante.documentNumber || 'No especificado'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-faint">Ubicación:</p>
              <p className="font-medium text-ink">
                {[postulante.district, postulante.province, postulante.department]
                  .filter(Boolean)
                  .join(', ') || 'No especificada'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-faint">Disponibilidad:</p>
              <p className="font-medium text-ink">{postulante.availability || 'No especificada'}</p>
            </div>
            <div>
              <p className="font-semibold text-faint">Fecha de Postulación:</p>
              <p className="font-medium text-ink">
                {new Date(postulante.fechaPostulacion).toLocaleDateString('es-PE')}
              </p>
            </div>
          </div>

          {/* Habilidades e Intereses */}
          <div>
            <h3 className="font-display text-lg font-bold text-ink">Habilidades</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {postulante.skills.length > 0 ? (
                postulante.skills.map((s, idx) => (
                  <Chip key={idx}>{s.label}</Chip>
                ))
              ) : (
                <p className="text-xs text-faint">Sin habilidades registradas</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-ink">Intereses</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {postulante.interests.length > 0 ? (
                postulante.interests.map((i, idx) => (
                  <Chip key={idx}>{i}</Chip>
                ))
              ) : (
                <p className="text-xs text-faint">Sin intereses registrados</p>
              )}
            </div>
          </div>

          {/* Biografía y Experiencia */}
          {postulante.bio && (
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Biografía / Presentación</h3>
              <p className="mt-1 text-sm text-muted">{postulante.bio}</p>
            </div>
          )}

          {postulante.experience && (
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Experiencia Previa</h3>
              <p className="mt-1 text-sm text-muted">{postulante.experience}</p>
            </div>
          )}

          {/* Sección de CV */}
          <div className="border-t border-line pt-4">
            <h3 className="font-display text-xl font-bold text-ink">Curriculum Vitae (CV)</h3>
            {postulante.hasCv && postulante.cvUrl ? (
              <div className="mt-3 space-y-3">
                <iframe
                  src={postulante.cvUrl}
                  title="Curriculum Vitae"
                  className="h-80 w-full rounded-xl border border-line"
                />
                <div className="flex justify-end">
                  <a
                    href={postulante.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
                  >
                    Descargar CV (PDF)
                  </a>
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-line bg-paper p-4 text-center text-sm text-muted">
                El voluntario no ha adjuntado un CV en PDF.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
