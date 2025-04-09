exports.up = (knex) => knex.schema.createTable('products', (table) => {
  table.increments('id').primary();
  table.string('name').notNullable();
  table.text('description');
  table.text('category');
  table.text('image');
  table.integer('quantity').notNullable().defaultTo(0);
  table.decimal('price', 10, 2).notNullable();
  table.decimal('rating', 10, 2).notNullable();
  table.timestamp('created_at').defaultTo(knex.fn.now());
  table.timestamp('updated_at').defaultTo(knex.fn.now());
});

exports.down = (knex) => knex.schema.dropTable('products');
