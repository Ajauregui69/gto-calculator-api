import type { HttpContext } from '@adonisjs/core/http'
import Hand from '#models/hand'
import { createHandValidator, updateHandValidator } from '#validators/hand'

export default class HandsController {
  /**
   * Get all hands for the authenticated user
   * GET /api/hands
   */
  async index({ auth, request, response }: HttpContext) {
    try {
      await auth.check()
      const user = auth.user!

      const page = request.input('page', 1)
      const limit = request.input('limit', 50)
      const sortBy = request.input('sort', '-created_at') // Default: newest first

      // Parse sort parameter (e.g., '-created_at' or 'created_at')
      const orderDirection = sortBy.startsWith('-') ? 'desc' : 'asc'
      const orderColumn = sortBy.replace(/^-/, '')

      const hands = await Hand.query()
        .where('user_id', user.id)
        .orderBy(orderColumn, orderDirection)
        .paginate(page, limit)

      return response.ok(hands)
    } catch (error) {
      return response.unauthorized({ message: 'Unauthorized' })
    }
  }

  /**
   * Get a single hand by ID
   * GET /api/hands/:id
   */
  async show({ auth, params, response }: HttpContext) {
    try {
      await auth.check()
      const user = auth.user!

      const hand = await Hand.query()
        .where('id', params.id)
        .where('user_id', user.id)
        .firstOrFail()

      return response.ok(hand)
    } catch (error) {
      return response.notFound({ message: 'Hand not found' })
    }
  }

  /**
   * Create a new hand
   * POST /api/hands
   */
  async store({ auth, request, response }: HttpContext) {
    try {
      await auth.check()
      const user = auth.user!

      const payload = await request.validateUsing(createHandValidator)

      const hand = await Hand.create({
        ...payload,
        userId: user.id,
      })

      return response.created(hand)
    } catch (error) {
      if (error.messages) {
        return response.badRequest({ errors: error.messages })
      }
      return response.badRequest({ message: 'Invalid data' })
    }
  }

  /**
   * Update a hand
   * PUT/PATCH /api/hands/:id
   */
  async update({ auth, params, request, response }: HttpContext) {
    try {
      await auth.check()
      const user = auth.user!

      const hand = await Hand.query()
        .where('id', params.id)
        .where('user_id', user.id)
        .firstOrFail()

      const payload = await request.validateUsing(updateHandValidator)

      hand.merge(payload)
      await hand.save()

      return response.ok(hand)
    } catch (error) {
      if (error.code === 'E_ROW_NOT_FOUND') {
        return response.notFound({ message: 'Hand not found' })
      }
      if (error.messages) {
        return response.badRequest({ errors: error.messages })
      }
      return response.badRequest({ message: 'Invalid data' })
    }
  }

  /**
   * Delete a hand
   * DELETE /api/hands/:id
   */
  async destroy({ auth, params, response }: HttpContext) {
    try {
      await auth.check()
      const user = auth.user!

      const hand = await Hand.query()
        .where('id', params.id)
        .where('user_id', user.id)
        .firstOrFail()

      await hand.delete()

      return response.noContent()
    } catch (error) {
      return response.notFound({ message: 'Hand not found' })
    }
  }

  /**
   * Get stats for user's hands
   * GET /api/hands/stats
   */
  async stats({ auth, response }: HttpContext) {
    try {
      await auth.check()
      const user = auth.user!

      const hands = await Hand.query().where('user_id', user.id)

      const stats = {
        totalHands: hands.length,
        correctDecisions: hands.filter((h) => h.wasCorrect).length,
        incorrectDecisions: hands.filter((h) => h.wasCorrect === false).length,
        totalProfit: hands.reduce((sum, h) => sum + (h.profitLoss || 0), 0),
        winRate:
          hands.filter((h) => h.result === 'win').length /
          hands.filter((h) => h.result !== null).length,
        byPosition: {} as Record<string, any>,
        byGameType: {} as Record<string, any>,
      }

      // Stats by position
      const positions = ['UTG', 'UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB']
      for (const position of positions) {
        const positionHands = hands.filter((h) => h.position === position)
        if (positionHands.length > 0) {
          stats.byPosition[position] = {
            total: positionHands.length,
            correct: positionHands.filter((h) => h.wasCorrect).length,
            profit: positionHands.reduce((sum, h) => sum + (h.profitLoss || 0), 0),
          }
        }
      }

      // Stats by game type
      const gameTypes = ['cash', 'tournament', 'sit_n_go']
      for (const gameType of gameTypes) {
        const gameTypeHands = hands.filter((h) => h.gameType === gameType)
        if (gameTypeHands.length > 0) {
          stats.byGameType[gameType] = {
            total: gameTypeHands.length,
            profit: gameTypeHands.reduce((sum, h) => sum + (h.profitLoss || 0), 0),
          }
        }
      }

      return response.ok(stats)
    } catch (error) {
      return response.unauthorized({ message: 'Unauthorized' })
    }
  }
}
