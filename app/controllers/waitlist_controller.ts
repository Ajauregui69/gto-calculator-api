import type { HttpContext } from '@adonisjs/core/http'
import Waitlist from '#models/waitlist'
import vine from '@vinejs/vine'

// Validator para el email del waitlist
const waitlistValidator = vine.compile(
  vine.object({
    email: vine.string().email().trim(),
    name: vine.string().optional().trim(),
    source: vine.string().optional().trim(),
  })
)

export default class WaitlistController {
  /**
   * Agregar email a waitlist
   * POST /api/waitlist
   */
  async store({ request, response }: HttpContext) {
    try {
      const data = await request.validateUsing(waitlistValidator)

      // Verificar si el email ya existe
      const existing = await Waitlist.query().where('email', data.email).first()

      if (existing) {
        return response.ok({
          message: 'Ya estás en la lista de espera',
          alreadyExists: true,
        })
      }

      // Crear nuevo registro
      const waitlistEntry = await Waitlist.create({
        email: data.email,
        name: data.name || null,
        source: data.source || 'landing',
        notified: false,
      })

      return response.created({
        message: '¡Gracias! Te notificaremos cuando lancemos',
        id: waitlistEntry.id,
        email: waitlistEntry.email,
      })
    } catch (error) {
      console.error('Waitlist error:', error)
      return response.badRequest({
        message: 'Error al agregar a la lista de espera',
        error: error.message,
      })
    }
  }

  /**
   * Obtener todos los registros de waitlist (admin)
   * GET /api/waitlist
   */
  async index({ response }: HttpContext) {
    try {
      const waitlist = await Waitlist.query().orderBy('created_at', 'desc')

      return response.ok({
        total: waitlist.length,
        waitlist: waitlist.map((entry) => ({
          id: entry.id,
          email: entry.email,
          name: entry.name,
          source: entry.source,
          notified: entry.notified,
          createdAt: entry.createdAt,
        })),
      })
    } catch (error) {
      console.error('Get waitlist error:', error)
      return response.internalServerError({ message: 'Error al obtener lista de espera' })
    }
  }

  /**
   * Obtener estadísticas del waitlist
   * GET /api/waitlist/stats
   */
  async stats({ response }: HttpContext) {
    try {
      const total = await Waitlist.query().count('* as total')
      const notified = await Waitlist.query().where('notified', true).count('* as total')
      const bySource = await Waitlist.query().groupBy('source').select('source').count('* as total')

      return response.ok({
        total: total[0].$extras.total,
        notified: notified[0].$extras.total,
        pending: total[0].$extras.total - notified[0].$extras.total,
        bySource: bySource.map((item) => ({
          source: item.source || 'unknown',
          count: item.$extras.total,
        })),
      })
    } catch (error) {
      console.error('Get waitlist stats error:', error)
      return response.internalServerError({ message: 'Error al obtener estadísticas' })
    }
  }
}
