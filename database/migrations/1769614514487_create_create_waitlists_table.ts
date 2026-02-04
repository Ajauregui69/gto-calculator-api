import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'waitlists'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('email', 255).notNullable().unique()
      table.string('name', 255).nullable()
      table.string('source', 100).nullable() // de dónde vino: landing, referral, etc
      table.text('notes').nullable()
      table.boolean('notified').defaultTo(false) // si ya le enviamos el email de launch
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}