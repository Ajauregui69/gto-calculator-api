import { DateTime } from 'luxon'
import { BaseModel, beforeCreate, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import { randomUUID } from 'node:crypto'

type Position = 'UTG' | 'UTG+1' | 'MP' | 'MP+1' | 'HJ' | 'CO' | 'BTN' | 'SB' | 'BB'
type Action = 'fold' | 'call' | 'raise' | '3bet' | '4bet' | 'all-in' | 'check'
type Result = 'win' | 'lose' | 'fold_preflop'
type LuckFactor = 'skill' | 'luck' | 'bad_beat' | 'cooler'
type GameType = 'cash' | 'tournament' | 'sit_n_go'

interface OpponentActions {
  preflop?: Record<string, string>
  flop?: Record<string, string>
  turn?: Record<string, string>
  river?: Record<string, string>
}

export default class Hand extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @beforeCreate()
  static assignUuid(hand: Hand) {
    if (!hand.id) {
      hand.id = randomUUID()
    }
  }

  @column()
  declare userId: string

  // Cards
  @column()
  declare card1: string

  @column()
  declare card2: string

  // Position
  @column()
  declare position: Position

  // Actions
  @column()
  declare actionTaken: Action

  @column()
  declare gtoAction: string | null

  @column()
  declare wasCorrect: boolean | null

  @column()
  declare analysis: string | null

  @column()
  declare luckFactor: LuckFactor

  // Community Cards
  @column()
  declare flop1: string | null

  @column()
  declare flop2: string | null

  @column()
  declare flop3: string | null

  @column()
  declare turn: string | null

  @column()
  declare river: string | null

  // Opponent Actions
  @column({
    prepare: (value: OpponentActions | null) => (value ? JSON.stringify(value) : null),
    consume: (value: string | null) => (value ? JSON.parse(value) : null),
  })
  declare opponentActions: OpponentActions | null

  // Result
  @column()
  declare result: Result | null

  @column()
  declare profitLoss: number | null

  // Session
  @column()
  declare gameType: GameType

  @column()
  declare stakes: string | null

  @column()
  declare notes: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relationships
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>
}