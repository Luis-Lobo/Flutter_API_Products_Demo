exports.up = async function(knex) {
  await knex.schema.alterTable('users', (table) => {
    table.string('email').notNullable().alter();
    table.string('password').notNullable().alter();
  });
};

exports.down = async function(knex) {
  await knex.schema.alterTable('users', (table) => {
    table.string('email').nullable().alter();
    table.string('password').nullable().alter();
  });
};