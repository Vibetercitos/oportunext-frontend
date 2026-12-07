import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import {
  createIdentityBackend,
  type IdentityBackend,
  PASSWORD,
} from '@test/msw/identity-backend'
import { worker } from '@test/msw/worker'
import { renderRoute } from '@test/support/render-route'
import { RegisterPage } from './RegisterPage'

let backend: IdentityBackend

beforeEach(async () => {
  backend = createIdentityBackend()
  worker.use(...backend.handlers)
  await renderRoute(<RegisterPage />, { path: '/register' })
})

async function fillForm(email: string, password: string, accept = true, names = { firstName: 'Ana', lastName: 'Torres' }) {
  await page.getByLabelText('Nombres').fill(names.firstName)
  await page.getByLabelText('Apellidos').fill(names.lastName)
  await page.getByLabelText('Correo').fill(email)
  await page.getByLabelText('Contraseña', { exact: true }).fill(password)
  await page.getByLabelText('Repite la contraseña', { exact: true }).fill(password)
  if (accept) await page.getByLabelText('Acepto el tratamiento de mis datos personales y los términos de uso.').click()
  await page.getByRole('button', { name: 'Crear mi cuenta' }).click()
}

describe('Registro de voluntario', () => {
  it('permite leer el texto del consentimiento con su versión', async () => {
    await page.getByText('Resumen del tratamiento de datos (versión 2026-12)').click()

    await expect.element(page.getByText(/oXtunity trata tus datos de cuenta/)).toBeVisible()
  })

  it('cambiar entre crear cuenta e iniciar sesión', async () => {
    const tabs = page.getByRole('navigation', { name: 'Acceso' })
    await expect.element(tabs.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('aria-current', 'page')

    await tabs.getByRole('link', { name: 'Iniciar sesión' }).click()

    await expect.element(page.getByTestId('location')).toHaveTextContent('/login')
  })

  it('Registro exitoso: lleva al login con un mensaje, sin iniciar sesión', async () => {
    await fillForm('ana@correo.com', PASSWORD)

    await expect.element(page.getByTestId('location')).toHaveTextContent('/login')
    await expect.element(page.getByTestId('notice')).toHaveTextContent('Tu cuenta fue creada')
    expect(backend.requestsTo('/auth/register')[0].body).toEqual({
      firstName: 'Ana',
      lastName: 'Torres',
      email: 'ana@correo.com',
      password: PASSWORD,
      consentAccepted: true,
      consentVersion: '2026-12',
    })
    expect(localStorage.length).toBe(0)
  })

  it('Correo ya registrado: mensaje genérico que no confirma la cuenta', async () => {
    backend.addUser({ email: 'ana@correo.com' })

    await fillForm('ana@correo.com', PASSWORD)

    await expect
      .element(page.getByRole('alert'))
      .toHaveTextContent('No pudimos crear la cuenta con ese correo')
    await expect.element(page.getByTestId('location')).not.toBeInTheDocument()
  })

  it('Contraseña que no cumple la política: indica el requisito y no envía', async () => {
    await fillForm('ana@correo.com', '123456789')

    await expect
      .element(page.getByText('La contraseña debe tener al menos 10 caracteres.'))
      .toBeVisible()
    expect(backend.requestsTo('/auth/register')).toHaveLength(0)
  })

  it('requiere que las dos contraseñas coincidan', async () => {
    await page.getByLabelText('Nombres').fill('Ana')
    await page.getByLabelText('Apellidos').fill('Torres')
    await page.getByLabelText('Correo').fill('ana@correo.com')
    await page.getByLabelText('Contraseña', { exact: true }).fill(PASSWORD)
    await page.getByLabelText('Repite la contraseña', { exact: true }).fill('otra-contrasena')
    await page.getByLabelText('Acepto el tratamiento de mis datos personales y los términos de uso.').click()
    await page.getByRole('button', { name: 'Crear mi cuenta' }).click()

    await expect.element(page.getByText('Las contraseñas no coinciden.')).toBeVisible()
    expect(backend.requestsTo('/auth/register')).toHaveLength(0)
  })

  it('muestra la contraseña y explica los requisitos', async () => {
    const password = page.getByLabelText('Contraseña', { exact: true })
    await password.fill(PASSWORD)
    await expect.element(password).toHaveAttribute('type', 'password')

    await page.getByRole('button', { name: 'Mostrar contraseña' }).click()
    await expect.element(password).toHaveAttribute('type', 'text')
    await expect.element(password).toHaveValue(PASSWORD)
    await page.getByRole('button', { name: 'Ocultar contraseña' }).click()
    await expect.element(password).toHaveAttribute('type', 'password')

    await page.getByLabelText('Requisitos de contraseña').click()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('entre 10 y 64 caracteres')
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('mayúscula, una minúscula, un número y un símbolo')
  })

  it('rechaza una contraseña de más de 64 caracteres', async () => {
    await fillForm('ana@correo.com', 'Áa1!' + 'á'.repeat(61))

    await expect.element(page.getByText('La contraseña debe tener como máximo 64 caracteres.')).toBeVisible()
    expect(backend.requestsTo('/auth/register')).toHaveLength(0)
  })

  it('explica la combinación que falta antes de enviar', async () => {
    await fillForm('ana@correo.com', 'contrasena1!')

    await expect.element(page.getByText('Incluye al menos una letra mayúscula.')).toBeVisible()
    expect(backend.requestsTo('/auth/register')).toHaveLength(0)
  })

  it('Nombres incompletos: indica el requisito en cada campo y no envía', async () => {
    await fillForm('ana@correo.com', PASSWORD, true, { firstName: ' A ', lastName: '' })

    await expect.element(page.getByText('Escribe tus nombres (al menos 2 letras).')).toBeVisible()
    await expect.element(page.getByText('Escribe tus apellidos (al menos 2 letras).')).toBeVisible()
    expect(backend.requestsTo('/auth/register')).toHaveLength(0)
  })

  it('envía los nombres sin espacios sobrantes', async () => {
    await fillForm('ana@correo.com', PASSWORD, true, { firstName: '  Ana   Lucía ', lastName: ' Torres ' })

    await expect.element(page.getByTestId('location')).toHaveTextContent('/login')
    expect(backend.requestsTo('/auth/register')[0].body).toMatchObject({ firstName: 'Ana Lucía', lastName: 'Torres' })
  })

  it('no envía el formulario sin aceptar el consentimiento', async () => {
    await fillForm('ana@correo.com', PASSWORD, false)

    await expect.element(page.getByText(/Debes aceptar el tratamiento/)).toBeVisible()
    expect(backend.requestsTo('/auth/register')).toHaveLength(0)
  })

  it('Texto del consentimiento desactualizado: pide recargar la página', async () => {
    backend.failNext('POST', '/auth/register', () =>
      HttpResponse.json(
        { statusCode: 400, code: 'CONSENT_VERSION_MISMATCH', message: 'x' },
        { status: 400 },
      ),
    )

    await fillForm('ana@correo.com', PASSWORD)

    await expect
      .element(page.getByRole('alert'))
      .toHaveTextContent('Recarga la página para leer la versión vigente')
  })
})
