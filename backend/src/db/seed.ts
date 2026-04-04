import { db } from './instance';
import bcrypt from "bcryptjs";

export async function runSeed() {
  console.log("🌱 Starting Database Seeding...");

  try {
    // Drop existing tables
    await db.query(`
      REMOVE TABLE IF EXISTS user;
      REMOVE TABLE IF EXISTS recipe;
      REMOVE TABLE IF EXISTS ingredient;
      REMOVE TABLE IF EXISTS contains;
      REMOVE TABLE IF EXISTS substitute;
      REMOVE TABLE IF EXISTS saved;
      REMOVE TABLE IF EXISTS rated;
      REMOVE TABLE IF EXISTS allergic_to;
    `);

    // Define tables (Schemafull)
    await db.query(`
      DEFINE TABLE recipe SCHEMAFULL;
      DEFINE FIELD name ON recipe TYPE string;
      DEFINE FIELD description ON recipe TYPE string;
      DEFINE FIELD category ON recipe TYPE string;
      DEFINE FIELD difficulty ON recipe TYPE string;
      DEFINE FIELD prep_time ON recipe TYPE int;
      DEFINE FIELD cook_time ON recipe TYPE int;
      DEFINE FIELD servings ON recipe TYPE int;
      DEFINE FIELD image_url ON recipe TYPE option<string>;
      DEFINE FIELD created_at ON recipe TYPE datetime DEFAULT time::now();
      
      DEFINE FIELD steps ON recipe TYPE array<object>;
      DEFINE FIELD steps.*.order ON recipe TYPE int;
      DEFINE FIELD steps.*.description ON recipe TYPE string;

      DEFINE FIELD nutrition ON recipe TYPE any; 
      DEFINE FIELD extra ON recipe TYPE any;

      DEFINE TABLE ingredient SCHEMAFULL;
      DEFINE FIELD name ON ingredient TYPE string;
      DEFINE FIELD category ON ingredient TYPE string;
      DEFINE FIELD image_url ON ingredient TYPE option<string>;

      DEFINE TABLE user SCHEMAFULL;
      DEFINE FIELD email ON user TYPE string;
      DEFINE FIELD name ON user TYPE string;
      DEFINE FIELD password_hash ON user TYPE string;
      DEFINE FIELD created_at ON user TYPE datetime DEFAULT time::now();

      DEFINE TABLE contains SCHEMAFULL TYPE RELATION IN recipe OUT ingredient;
      DEFINE FIELD amount ON contains TYPE float;
      DEFINE FIELD unit ON contains TYPE string;

      DEFINE TABLE substitute SCHEMAFULL TYPE RELATION IN ingredient OUT ingredient;
      DEFINE FIELD note ON substitute TYPE option<string>;

      DEFINE TABLE saved SCHEMAFULL TYPE RELATION IN user OUT recipe;
      DEFINE FIELD saved_at ON saved TYPE datetime DEFAULT time::now();

      DEFINE TABLE rated SCHEMAFULL TYPE RELATION IN user OUT recipe;
      DEFINE FIELD score ON rated TYPE int;
      DEFINE FIELD comment ON rated TYPE option<string>;
      DEFINE FIELD rated_at ON rated TYPE datetime DEFAULT time::now();

      DEFINE TABLE allergic_to SCHEMAFULL TYPE RELATION IN user OUT ingredient;
    `);

    const adminPassword = 'admin123';
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(adminPassword, salt);

    console.log("👤 Creating Tech Admin...");

    await db.query(`
      CREATE user:admin SET 
        name = 'Tech Admin',
        email = 'admin@example.com',
        password_hash = '${hash}',
        created_at = time::now();
    `);

    // Insert Ingredients
    await db.query(`
      CREATE ingredient:chicken SET name = 'Chicken Breast', category = 'meat';
      CREATE ingredient:rice SET name = 'White Rice', category = 'grain';
      CREATE ingredient:lemon SET name = 'Lemon', category = 'fruit';
      CREATE ingredient:butter SET name = 'Butter', category = 'dairy';
      CREATE ingredient:margarine SET name = 'Margarine', category = 'dairy_substitute';
    `);

    // Add substitutes
    await db.query(`
      RELATE ingredient:butter->substitute->ingredient:margarine SET note = 'Use in a 1:1 ratio';
    `);

    // Insert Recipe
    await db.query(`
      CREATE recipe:lemon_chicken SET 
        name = 'Lemon Chicken with Rice', 
        description = 'A simple and delicious lemon chicken over rice.',
        category = 'main',
        difficulty = 'easy',
        prep_time = 10,
        cook_time = 20,
        servings = 2,
        steps = [
          { order: 1, description: 'Cook the rice.' },
          { order: 2, description: 'Fry the chicken with butter.' },
          { order: 3, description: 'Add lemon juice.' }
        ];
    `);

    // Relate Recipe to Ingredients
    await db.query(`
      RELATE recipe:lemon_chicken->contains->ingredient:chicken SET amount = 500, unit = 'g';
      RELATE recipe:lemon_chicken->contains->ingredient:rice SET amount = 200, unit = 'g';
      RELATE recipe:lemon_chicken->contains->ingredient:lemon SET amount = 1, unit = 'pcs';
      RELATE recipe:lemon_chicken->contains->ingredient:butter SET amount = 2, unit = 'tbsp';
    `);

    console.log("Database seeded successfully.");
  } catch (e) {
    console.error("Error seeding DB", e);
    throw e;
  }
}