# Project Instruction — Recipe Platform with SurrealDB

## Context

This is a lab assignment for the course **"Design of Information and Communication Systems with Distributed and Non-Relational Databases"**.

The goal of the project is to design a system that demonstrates the **disadvantages of a relational database (PostgreSQL)** and the **advantages of a non-relational database (SurrealDB)** for a specific domain.

## Domain

**Recipe platform with ingredient-based search** — a system where users can search for recipes based on available ingredients, account for allergies, find ingredient substitutes, save favorite recipes, and leave reviews.

## Why SurrealDB

SurrealDB is a multi-model non-relational database that combines document, graph, and relational models in a single engine with a unified query language, SurrealQL. It was chosen because the domain **naturally requires different data models simultaneously**:

### Document Model
Each recipe is a complex document with varying structure: name, description, an array of preparation steps, time, difficulty, photo, comments (nested array). Different recipes have different numbers of steps and different fields (baking recipes have oven temperature, cocktail recipes have shaker type). In PostgreSQL this would require 6–8 tables with JOINs, or JSONB with loss of type safety.

### Graph Model
- **Ingredients ↔ Recipes**: `contains` relationship with weight (quantity, unit of measurement)
- **Ingredients ↔ Ingredients**: `substitute` relationship (substitutes: butter ↔ margarine)
- **Users → Recipes**: `saved`, `rated`, `cooked` relationships

These graph relationships enable queries such as:
- "What can I cook with chicken, rice, and lemon?" — intersection over the ingredient graph
- "What can I substitute for a missing ingredient?" — graph traversal of substitutes
- "Recipes cooked by people with similar tastes" — collaborative filtering through the graph

### Relational Model
Users, their allergies, recipe categories — structured data with a strict schema.

## Tech Stack

- **Backend**: ExpressJS
- **Database**: SurrealDB (latest stable version)
- **SurrealDB SDK**: `surrealdb` (official npm package)

## SurrealDB Database Structure

### Tables (Documents)

**recipe** — recipes (document model, flexible schema)
```sql
DEFINE TABLE recipe SCHEMAFULL;
-- Core fields
DEFINE FIELD name ON recipe TYPE string;
DEFINE FIELD description ON recipe TYPE string;
DEFINE FIELD category ON recipe TYPE string; -- "dessert", "main", "soup", etc.
DEFINE FIELD difficulty ON recipe TYPE string; -- "easy", "medium", "hard"
DEFINE FIELD prep_time ON recipe TYPE int; -- minutes
DEFINE FIELD cook_time ON recipe TYPE int; -- minutes
DEFINE FIELD servings ON recipe TYPE int;
DEFINE FIELD image_url ON recipe TYPE option<string>;
DEFINE FIELD created_at ON recipe TYPE datetime DEFAULT time::now();
-- Nested structure (document model advantage)
DEFINE FIELD steps ON recipe TYPE array<object>; -- [{order, description, tip?}]
DEFINE FIELD nutrition ON recipe TYPE option<object>; -- {calories, protein, carbs, fat}
-- Additional fields depending on category (flexible schema)
DEFINE FIELD extra ON recipe TYPE option<object>; -- {oven_temp, shaker_type, etc.}
```

**ingredient** — ingredients
```sql
DEFINE TABLE ingredient SCHEMAFULL;
DEFINE FIELD name ON ingredient TYPE string;
DEFINE FIELD category ON ingredient TYPE string; -- "meat", "vegetable", "spice", etc.
DEFINE FIELD image_url ON ingredient TYPE option<string>;
```

**user** — users (relational model, strict schema)
```sql
DEFINE TABLE user SCHEMAFULL;
DEFINE FIELD email ON user TYPE string;
DEFINE FIELD name ON user TYPE string;
DEFINE FIELD password_hash ON user TYPE string;
DEFINE FIELD created_at ON user TYPE datetime DEFAULT time::now();
```

### Graph Edges (RELATE)

```sql
-- Recipe contains an ingredient (with quantity and unit of measurement)
DEFINE TABLE contains SCHEMAFULL;
DEFINE FIELD in ON contains TYPE record<recipe>;
DEFINE FIELD out ON contains TYPE record<ingredient>;
DEFINE FIELD amount ON contains TYPE float;
DEFINE FIELD unit ON contains TYPE string; -- "g", "ml", "pcs", "tbsp", etc.

-- An ingredient can substitute another ingredient
DEFINE TABLE substitute SCHEMAFULL;
DEFINE FIELD in ON substitute TYPE record<ingredient>;
DEFINE FIELD out ON substitute TYPE record<ingredient>;
DEFINE FIELD note ON substitute TYPE option<string>; -- "use in a 1:1 ratio"

-- User saved a recipe
DEFINE TABLE saved SCHEMAFULL;
DEFINE FIELD in ON saved TYPE record<user>;
DEFINE FIELD out ON saved TYPE record<recipe>;
DEFINE FIELD saved_at ON saved TYPE datetime DEFAULT time::now();

-- User rated a recipe
DEFINE TABLE rated SCHEMAFULL;
DEFINE FIELD in ON rated TYPE record<user>;
DEFINE FIELD out ON rated TYPE record<recipe>;
DEFINE FIELD score ON rated TYPE int; -- 1-5
DEFINE FIELD comment ON rated TYPE option<string>;
DEFINE FIELD rated_at ON rated TYPE datetime DEFAULT time::now();

-- User is allergic to an ingredient
DEFINE TABLE allergic_to SCHEMAFULL;
DEFINE FIELD in ON allergic_to TYPE record<user>;
DEFINE FIELD out ON allergic_to TYPE record<ingredient>;
```

### Key SurrealQL Queries

```sql
-- 1. Search for recipes by available ingredients (graph-based)
SELECT name, difficulty, prep_time + cook_time AS total_time,
       ->contains->ingredient.name AS ingredients
FROM recipe
WHERE ->contains->ingredient ALLINSIDE [ingredient:chicken, ingredient:rice, ingredient:lemon];

-- 2. Exclude a user's allergens (graph + relational)
SELECT name FROM recipe
WHERE NOT ->contains->ingredient IN (
    SELECT ->allergic_to->ingredient FROM user:petro
);

-- 3. Find substitutes for an ingredient (graph traversal)
SELECT ->substitute->ingredient.name AS substitutes,
       ->substitute.note AS notes
FROM ingredient:butter;

-- 4. Recommendations: recipes from users with similar tastes
SELECT <-saved<-user->saved->recipe.name AS also_saved,
       count() AS popularity
FROM recipe:carbonara
WHERE <-saved<-user->saved->recipe != recipe:carbonara
GROUP BY also_saved
ORDER BY popularity DESC LIMIT 10;

-- 5. Get a recipe with all details (document-based)
SELECT *,
       ->contains->ingredient.* AS ingredients,
       <-rated<-user.{name, score, comment} AS reviews
FROM recipe:carbonara;
```

## Code and Response Style

- Communication language: **English**
- Code and in-code comments: **English**
- Use TypeScript strict mode
- ExpressJS: modular architecture with separate modules for each entity
- All SurrealDB queries through the service layer (not in controllers)
- Variable and function names: camelCase
- SurrealDB table names: snake_case (lowercase)

## Documenting requirements
After the finishing of the backend, it will be given to frontend developers so the integration of Openapi documentation is required
the backend, requests and all required elements for frontenders should be described in openapi documentation