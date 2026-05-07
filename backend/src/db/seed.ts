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
      CREATE ingredient:spaghetti SET name = 'Spaghetti', category = 'pasta';
      CREATE ingredient:eggs SET name = 'Eggs', category = 'dairy';
      CREATE ingredient:bacon SET name = 'Bacon', category = 'meat';
      CREATE ingredient:cheese SET name = 'Pecorino Cheese', category = 'dairy';
      CREATE ingredient:tomato SET name = 'Tomato', category = 'vegetable';
      CREATE ingredient:cucumber SET name = 'Cucumber', category = 'vegetable';
      CREATE ingredient:feta SET name = 'Feta Cheese', category = 'dairy';
      CREATE ingredient:olives SET name = 'Black Olives', category = 'vegetable';
      CREATE ingredient:beef SET name = 'Beef Strips', category = 'meat';
      CREATE ingredient:broccoli SET name = 'Broccoli', category = 'vegetable';
      CREATE ingredient:soy_sauce SET name = 'Soy Sauce', category = 'sauce';
      CREATE ingredient:flour SET name = 'Flour', category = 'grain';
      CREATE ingredient:milk SET name = 'Milk', category = 'dairy';
      CREATE ingredient:mushrooms SET name = 'Mushrooms', category = 'vegetable';
      CREATE ingredient:onion SET name = 'Onion', category = 'vegetable';
      CREATE ingredient:tofu SET name = 'Tofu', category = 'protein_substitute';
      CREATE ingredient:chocolate SET name = 'Dark Chocolate', category = 'sweets';
      CREATE ingredient:sugar SET name = 'Sugar', category = 'pantry';
      CREATE ingredient:avocado SET name = 'Avocado', category = 'fruit';
      CREATE ingredient:lime SET name = 'Lime', category = 'fruit';
      CREATE ingredient:cilantro SET name = 'Cilantro', category = 'herb';
      CREATE ingredient:lettuce SET name = 'Romaine Lettuce', category = 'vegetable';
      CREATE ingredient:parmesan SET name = 'Parmesan Cheese', category = 'dairy';
      CREATE ingredient:shrimp SET name = 'Shrimp', category = 'seafood';
    `);

    // Add substitutes
    await db.query(`
      RELATE ingredient:butter->substitute->ingredient:margarine SET note = 'Use in a 1:1 ratio';
      RELATE ingredient:bacon->substitute->ingredient:mushrooms SET note = 'For the vegetarian version';
      RELATE ingredient:beef->substitute->ingredient:tofu SET note = 'Vegan alternative';
      RELATE ingredient:milk->substitute->ingredient:rice SET note = 'Lactose-free substitute';
      RELATE ingredient:lime->substitute->ingredient:lemon SET note = 'For a more exotic citrus flavor';
      RELATE ingredient:lemon->substitute->ingredient:lime SET note = 'For a sharper, more tropical flavor';
      RELATE ingredient:parmesan->substitute->ingredient:cheese SET note = 'Saltier, sharper Italian alternative';
      RELATE ingredient:cheese->substitute->ingredient:parmesan SET note = 'Milder, nuttier Italian alternative';
      RELATE ingredient:chicken->substitute->ingredient:tofu SET note = 'Plant-based protein alternative';
      RELATE ingredient:shrimp->substitute->ingredient:chicken SET note = 'Use diced chicken if avoiding seafood';
      RELATE ingredient:mushrooms->substitute->ingredient:tofu SET note = 'Meaty texture for vegan dishes';
      RELATE ingredient:chicken->substitute->ingredient:shrimp SET note = 'Use shrimp for a seafood version';
      RELATE ingredient:beef->substitute->ingredient:mushrooms SET note = 'Meaty texture without the meat';
      RELATE ingredient:bacon->substitute->ingredient:tofu SET note = 'Smoked tofu strips for a vegan twist';
      RELATE ingredient:mushrooms->substitute->ingredient:bacon SET note = 'For a smoky, meaty bite';
      RELATE ingredient:shrimp->substitute->ingredient:tofu SET note = 'Plant-based seafood swap';
    `);

    // Insert Recipe
    await db.query(`
      CREATE recipe:lemon_chicken SET 
        name = 'Lemon Chicken with Rice', 
        description = 'A simple and delicious lemon chicken over rice.',
        category = 'main', difficulty = 'easy', prep_time = 10, cook_time = 20, servings = 2,
        image_url = 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=800',
        steps = [
          { order: 1, description: 'Cook the rice.' },
          { order: 2, description: 'Fry the chicken with butter.' },
          { order: 3, description: 'Add lemon juice.' }
        ];
        
      CREATE recipe:carbonara SET 
        name = 'Classic Carbonara', 
        description = 'True Italian pasta without cream.',
        category = 'pasta', difficulty = 'medium', prep_time = 5, cook_time = 15, servings = 2,
        image_url = 'https://images.unsplash.com/photo-1612874742237-6526221588e3?q=80&w=800',
        steps = [
            { order: 1, description: 'Boil spaghetti.' },
            { order: 2, description: 'Fry bacon until crispy.' },
            { order: 3, description: 'Mix eggs with cheese and add to hot pasta.' }
        ];
    
      CREATE recipe:greek_salad SET 
        name = 'Greek Salad', 
        description = 'Fresh and healthy Mediterranean salad.',
        category = 'salad', difficulty = 'easy', prep_time = 10, cook_time = 0, servings = 1,
        image_url = 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=800',
        steps = [
            { order: 1, description: 'Chop vegetables.' },
            { order: 2, description: 'Add feta and olives.' },
            { order: 3, description: 'Drizzle with olive oil.' }
        ];
      
      CREATE recipe:beef_stir_fry SET 
        name = 'Beef Stir Fry', 
        description = 'Quick Asian-style beef with broccoli.',
        category = 'main', difficulty = 'medium', prep_time = 15, cook_time = 10, servings = 3,
        image_url = 'https://images.unsplash.com/photo-1738999353105-a19fcffefad2?q=80&w=800',
        steps = [
            { order: 1, description: 'Slice beef thinly.' },
            { order: 2, description: 'Stir fry with broccoli and garlic.' },
            { order: 3, description: 'Add soy sauce and ginger.' }
        ];
      
      CREATE recipe:pancakes SET 
        name = 'Fluffy Pancakes', 
        description = 'Perfect Sunday morning breakfast.',
        category = 'breakfast', difficulty = 'easy', prep_time = 5, cook_time = 10, servings = 4,
        image_url = 'https://images.unsplash.com/photo-1565299543923-37dd37887442?q=80&w=800',
        steps = [
            { order: 1, description: 'Mix dry and wet ingredients.' },
            { order: 2, description: 'Pour batter on a hot pan.' },
            { order: 3, description: 'Flip when bubbles appear.' }
        ];
      
      CREATE recipe:risotto SET 
        name = 'Mushroom Risotto', 
        description = 'Creamy rice with earthy mushrooms.',
        category = 'main', difficulty = 'hard', prep_time = 10, cook_time = 30, servings = 2,
        image_url = 'https://images.unsplash.com/photo-1572424075298-e17403e6f3bf?q=80&w=800',
        steps = [
            { order: 1, description: 'Sauté onions and mushrooms.' },
            { order: 2, description: 'Add rice and pour broth gradually.' },
            { order: 3, description: 'Finish with butter and parmesan.' }
        ];
      
      CREATE recipe:tomato_soup SET 
        name = 'Creamy Tomato Soup', 
        description = 'Warm and comforting soup for cold days.',
        category = 'soup', difficulty = 'easy', prep_time = 10, cook_time = 20, servings = 4,
        image_url = 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=800',
        steps = [
            { order: 1, description: 'Roast tomatoes and garlic.' },
            { order: 2, description: 'Blend until smooth.' },
            { order: 3, description: 'Simmer with basil and cream.' }
        ];
        
      CREATE recipe:caesar SET 
        name = 'Classic Caesar Salad', 
        description = 'The world famous salad with homemade dressing.',
        category = 'salad', difficulty = 'medium', prep_time = 15, cook_time = 5, servings = 2,
        image_url = 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?q=80&w=800',
        steps = [
            { order: 1, description: 'Grill the shrimp or chicken.' },
            { order: 2, description: 'Chop lettuce and mix with dressing.' },
            { order: 3, description: 'Top with parmesan and croutons.' }
        ];

      CREATE recipe:brownies SET 
        name = 'Fudgy Brownies', 
        description = 'Rich, dark, and incredibly chocolatey dessert.',
        category = 'dessert', difficulty = 'medium', prep_time = 15, cook_time = 25, servings = 8,
        image_url = 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800',
        steps = [
            { order: 1, description: 'Melt chocolate with butter.' },
            { order: 2, description: 'Whisk eggs with sugar and fold in flour.' },
            { order: 3, description: 'Bake at 180°C until the top is shiny.' }
        ];

      CREATE recipe:guacamole SET 
        name = 'Homemade Guacamole', 
        description = 'Creamy Mexican dip with a kick of lime.',
        category = 'appetizer', difficulty = 'easy', prep_time = 10, cook_time = 0, servings = 4,
        image_url = 'https://images.unsplash.com/photo-1680992071073-cb1696ba8d3e?q=80&w=800',
        steps = [
            { order: 1, description: 'Mash avocados in a bowl.' },
            { order: 2, description: 'Finely chop cilantro and onions.' },
            { order: 3, description: 'Mix with lime juice and salt.' }
        ];

      CREATE recipe:lemonade SET 
        name = 'Fresh Mint Lemonade', 
        description = 'The ultimate thirst quencher for summer days.',
        category = 'beverage', difficulty = 'easy', prep_time = 10, cook_time = 0, servings = 6,
        image_url = 'https://images.unsplash.com/photo-1754594537133-796eb54f206c?q=80&w=800',
        steps = [
            { order: 1, description: 'Squeeze fresh lemons.' },
            { order: 2, description: 'Dissolve sugar in water.' },
            { order: 3, description: 'Add mint leaves and lots of ice.' }
        ];
    `);

    // Relate Recipe to Ingredients
    await db.query(`
      RELATE recipe:lemon_chicken->contains->ingredient:chicken SET amount = 500, unit = 'g';
      RELATE recipe:lemon_chicken->contains->ingredient:rice SET amount = 200, unit = 'g';
      RELATE recipe:lemon_chicken->contains->ingredient:lemon SET amount = 1, unit = 'pcs';
      RELATE recipe:lemon_chicken->contains->ingredient:butter SET amount = 2, unit = 'tbsp';
      
      RELATE recipe:carbonara->contains->ingredient:spaghetti SET amount = 200, unit = 'g';
      RELATE recipe:carbonara->contains->ingredient:eggs SET amount = 3, unit = 'pcs';
      RELATE recipe:carbonara->contains->ingredient:bacon SET amount = 100, unit = 'g';
      
      RELATE recipe:greek_salad->contains->ingredient:tomato SET amount = 2, unit = 'pcs';
      RELATE recipe:greek_salad->contains->ingredient:cucumber SET amount = 1, unit = 'pcs';
      RELATE recipe:greek_salad->contains->ingredient:feta SET amount = 50, unit = 'g';
      
      RELATE recipe:beef_stir_fry->contains->ingredient:beef SET amount = 400, unit = 'g';
      RELATE recipe:beef_stir_fry->contains->ingredient:broccoli SET amount = 200, unit = 'g';
      RELATE recipe:beef_stir_fry->contains->ingredient:soy_sauce SET amount = 2, unit = 'tbsp';
      
      RELATE recipe:pancakes->contains->ingredient:flour SET amount = 250, unit = 'g';
      RELATE recipe:pancakes->contains->ingredient:milk SET amount = 300, unit = 'ml';
      RELATE recipe:pancakes->contains->ingredient:eggs SET amount = 1, unit = 'pcs';
      
      RELATE recipe:risotto->contains->ingredient:rice SET amount = 200, unit = 'g';
      RELATE recipe:risotto->contains->ingredient:mushrooms SET amount = 150, unit = 'g';
      RELATE recipe:risotto->contains->ingredient:onion SET amount = 1, unit = 'pcs';
      
      RELATE recipe:tomato_soup->contains->ingredient:tomato SET amount = 1, unit = 'kg';
      RELATE recipe:tomato_soup->contains->ingredient:onion SET amount = 1, unit = 'pcs';
      
      RELATE recipe:caesar->contains->ingredient:lettuce SET amount = 1, unit = 'head';
      RELATE recipe:caesar->contains->ingredient:parmesan SET amount = 50, unit = 'g';
      RELATE recipe:caesar->contains->ingredient:shrimp SET amount = 200, unit = 'g';
      
      RELATE recipe:brownies->contains->ingredient:chocolate SET amount = 200, unit = 'g';
      RELATE recipe:brownies->contains->ingredient:butter SET amount = 150, unit = 'g';
      RELATE recipe:brownies->contains->ingredient:sugar SET amount = 200, unit = 'g';
      
      RELATE recipe:guacamole->contains->ingredient:avocado SET amount = 3, unit = 'pcs';
      RELATE recipe:guacamole->contains->ingredient:lime SET amount = 1, unit = 'pcs';
      RELATE recipe:guacamole->contains->ingredient:cilantro SET amount = 1, unit = 'bunch';
      
      RELATE recipe:lemonade->contains->ingredient:lemon SET amount = 4, unit = 'pcs';
      RELATE recipe:lemonade->contains->ingredient:sugar SET amount = 100, unit = 'g';
    `);

    console.log("Database seeded successfully.");
  } catch (e) {
    console.error("Error seeding DB", e);
    throw e;
  }
}