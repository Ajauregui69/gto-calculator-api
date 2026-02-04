import vine from '@vinejs/vine'

/**
 * Validator for creating a new hand
 */
export const createHandValidator = vine.compile(
  vine.object({
    card1: vine.string().minLength(2).maxLength(2),
    card2: vine.string().minLength(2).maxLength(2),
    position: vine.enum(['UTG', 'UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB']),
    actionTaken: vine.enum(['fold', 'call', 'raise', '3bet', '4bet', 'all-in', 'check']),
    gtoAction: vine.string().optional().nullable(),
    wasCorrect: vine.boolean().optional().nullable(),
    analysis: vine.string().optional().nullable(),
    luckFactor: vine
      .enum(['skill', 'luck', 'bad_beat', 'cooler'])
      .optional()
      .transform((value) => value || 'skill'),
    flop1: vine.string().minLength(2).maxLength(2).optional().nullable(),
    flop2: vine.string().minLength(2).maxLength(2).optional().nullable(),
    flop3: vine.string().minLength(2).maxLength(2).optional().nullable(),
    turn: vine.string().minLength(2).maxLength(2).optional().nullable(),
    river: vine.string().minLength(2).maxLength(2).optional().nullable(),
    opponentActions: vine
      .object({
        preflop: vine.record(vine.string()).optional(),
        flop: vine.record(vine.string()).optional(),
        turn: vine.record(vine.string()).optional(),
        river: vine.record(vine.string()).optional(),
      })
      .optional()
      .nullable(),
    result: vine.enum(['win', 'lose', 'fold_preflop']).optional().nullable(),
    profitLoss: vine.number().optional().nullable(),
    gameType: vine
      .enum(['cash', 'tournament', 'sit_n_go'])
      .optional()
      .transform((value) => value || 'cash'),
    stakes: vine.string().optional().nullable(),
    notes: vine.string().optional().nullable(),
  })
)

/**
 * Validator for updating a hand
 * All fields are optional since it's a partial update
 */
export const updateHandValidator = vine.compile(
  vine.object({
    card1: vine.string().minLength(2).maxLength(2).optional(),
    card2: vine.string().minLength(2).maxLength(2).optional(),
    position: vine.enum(['UTG', 'UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB']).optional(),
    actionTaken: vine.enum(['fold', 'call', 'raise', '3bet', '4bet', 'all-in', 'check']).optional(),
    gtoAction: vine.string().optional().nullable(),
    wasCorrect: vine.boolean().optional().nullable(),
    analysis: vine.string().optional().nullable(),
    luckFactor: vine.enum(['skill', 'luck', 'bad_beat', 'cooler']).optional(),
    flop1: vine.string().minLength(2).maxLength(2).optional().nullable(),
    flop2: vine.string().minLength(2).maxLength(2).optional().nullable(),
    flop3: vine.string().minLength(2).maxLength(2).optional().nullable(),
    turn: vine.string().minLength(2).maxLength(2).optional().nullable(),
    river: vine.string().minLength(2).maxLength(2).optional().nullable(),
    opponentActions: vine
      .object({
        preflop: vine.record(vine.string()).optional(),
        flop: vine.record(vine.string()).optional(),
        turn: vine.record(vine.string()).optional(),
        river: vine.record(vine.string()).optional(),
      })
      .optional()
      .nullable(),
    result: vine.enum(['win', 'lose', 'fold_preflop']).optional().nullable(),
    profitLoss: vine.number().optional().nullable(),
    gameType: vine.enum(['cash', 'tournament', 'sit_n_go']).optional(),
    stakes: vine.string().optional().nullable(),
    notes: vine.string().optional().nullable(),
  })
)
