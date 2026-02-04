import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'hands'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()

      // User relationship
      table.uuid('user_id').notNullable()
      table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE')

      // Cards
      table.string('card1', 2).notNullable() // e.g., "AS", "KH"
      table.string('card2', 2).notNullable()

      // Position
      table.enum('position', ['UTG', 'UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB']).notNullable()

      // Action taken
      table.enum('action_taken', ['fold', 'call', 'raise', '3bet', '4bet', 'all-in', 'check']).notNullable()

      // GTO Analysis
      table.string('gto_action', 50).nullable()
      table.boolean('was_correct').nullable()
      table.text('analysis').nullable()
      table.enum('luck_factor', ['skill', 'luck', 'bad_beat', 'cooler']).defaultTo('skill')

      // Community Cards (optional)
      table.string('flop1', 2).nullable()
      table.string('flop2', 2).nullable()
      table.string('flop3', 2).nullable()
      table.string('turn', 2).nullable()
      table.string('river', 2).nullable()

      // Opponent Actions (JSON)
      table.json('opponent_actions').nullable()

      // Result
      table.enum('result', ['win', 'lose', 'fold_preflop']).nullable()
      table.decimal('profit_loss', 10, 2).nullable() // in BB

      // Session info
      table.enum('game_type', ['cash', 'tournament', 'sit_n_go']).defaultTo('cash')
      table.string('stakes', 50).nullable() // e.g., "NL50", "NL100"
      table.text('notes').nullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')

      // Indexes for performance
      table.index('user_id')
      table.index('position')
      table.index('result')
      table.index('created_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}