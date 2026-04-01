const BASE_URL = 'http://localhost:3000/api';

async function test() {
  console.log('Starting tests...');
  let token;

  // 1. Register
  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', name: 'Test User', password: 'password123' })
    });
    const data = await res.json();
    console.log('Register:', res.status, await res.text());
  } catch (e) { console.error('Register failed', e); }

  // 2. Login
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', password: 'password123' })
    });
    const data = await res.json();
    token = data.token;
    console.log('Login:', res.status, await res.text());
  } catch (e) { console.error('Login failed', e); }

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 3. Get Profile
  try {
    const res = await fetch(`${BASE_URL}/auth/me`, { headers: authHeaders });
    const data = await res.json();
    console.log('Get Profile:', res.status, await res.text());
  } catch (e) { console.error('Get Profile failed', e); }

  // 4. Get Ingredients
  try {
    const res = await fetch(`${BASE_URL}/ingredients`);
    const data = await res.json();
    console.log('Get Ingredients:', res.status, await res.text());
  } catch (e) { console.error('Get Ingredients failed', e); }

  // 5. Get Recipes
  try {
    const res = await fetch(`${BASE_URL}/recipes`);
    const data = await res.json();
    console.log('Get Recipes:', res.status, await res.text());
  } catch (e) { console.error('Get Recipes failed', e); }

  // 6. Search Recipes by ingredient
  try {
    const res = await fetch(`${BASE_URL}/recipes/search?ingredients=Chicken Breast&ingredients=Lemon`);
    const data = await res.json();
    console.log('Search Recipes:', res.status, await res.text());
  } catch (e) { console.error('Search Recipes failed', e); }

  // 7. Get Recipe By ID (assuming lemon_chicken)
  try {
    const res = await fetch(`${BASE_URL}/recipes/lemon_chicken`);
    const data = await res.json();
    console.log('Get Recipe By ID:', res.status, await res.text());
  } catch (e) { console.error('Get Recipe By ID failed', e); }

  // 8. Save Recipe
  try {
    const res = await fetch(`${BASE_URL}/recipes/lemon_chicken/save`, { method: 'POST', headers: authHeaders });
    console.log('Save Recipe:', res.status, await res.text());
  } catch (e) { console.error('Save Recipe failed', e); }

  // 9. Rate Recipe
  try {
    const res = await fetch(`${BASE_URL}/recipes/lemon_chicken/rate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ score: 5, comment: 'Great!' })
    });
    console.log('Rate Recipe:', res.status, await res.text());
  } catch (e) { console.error('Rate Recipe failed', e); }

  // 10. Add Allergy
  try {
    const res = await fetch(`${BASE_URL}/users/me/allergies/lemon`, { method: 'POST', headers: authHeaders });
    console.log('Add Allergy:', res.status, await res.text());
  } catch (e) { console.error('Add Allergy failed', e); }

  // 11. Search without Allergens
  try {
    const res = await fetch(`${BASE_URL}/recipes/search/safe`, { headers: authHeaders });
    const data = await res.json();
    console.log('Search Safe Recipes:', res.status, await res.text());
  } catch (e) { console.error('Search Safe Recipes failed', e); }

  // 12. Substitutes
  try {
    const res = await fetch(`${BASE_URL}/ingredients/butter/substitutes`);
    const data = await res.json();
    console.log('Get Substitutes:', res.status, await res.text());
  } catch (e) { console.error('Get Substitutes failed', e); }

  console.log('Tests completed.');
}

test();
