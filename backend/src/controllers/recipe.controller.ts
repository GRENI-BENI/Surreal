import {
  Controller,
  Get,
  Post,
  Delete,
  Route,
  Tags,
  Path,
  Query,
  Body,
  Security,
  Request
} from "tsoa";
import { RecipeService } from "../services/recipe.service";
import { Recipe } from "../models/types";

export interface RateRecipeDto {
  score: number;
  comment?: string;
}

@Route("api/recipes")
@Tags("Recipes")
export class RecipeController extends Controller {
  private recipeService = new RecipeService();

  @Get()
  public async getAllRecipes(): Promise<Recipe[]> {
    return this.recipeService.getAllRecipes();
  }

  @Get("search")
  public async searchRecipes(
    @Query() ingredients?: string[]
  ): Promise<Recipe[]> {
    return this.recipeService.searchByIngredients(ingredients || []);
  }
  
  @Security("jwt")
  @Get("search/safe")
  public async searchWithoutAllergens(@Request() request: any): Promise<Recipe[]> {
    const userId = request.user?.id || (request as any).id;
    return this.recipeService.searchWithoutAllergens(userId);
  }

  @Get("{id}")
  public async getRecipeById(@Path() id: string): Promise<Recipe | null> {
    return this.recipeService.getRecipeById(id);
  }

  @Get("{id}/recommendations")
  public async getRecommendations(@Path() id: string): Promise<any[]> {
    return this.recipeService.getRecommendations(id);
  }

  @Security("jwt")
  @Post("{id}/save")
  public async saveRecipe(@Path() id: string, @Request() request: any): Promise<void> {
    const userId = request.user?.id || (request as any).id;
    await this.recipeService.saveRecipe(userId, id);
  }

  @Security("jwt")
  @Delete("{id}/save")
  public async removeSavedRecipe(@Path() id: string, @Request() request: any): Promise<void> {
    const userId = request.user?.id || (request as any).id;
    await this.recipeService.removeSavedRecipe(userId, id);
  }

  @Security("jwt")
  @Post("{id}/rate")
  public async rateRecipe(
    @Path() id: string,
    @Body() body: RateRecipeDto,
    @Request() request: any
  ): Promise<void> {
    const userId = request.user?.id || (request as any).id;
    await this.recipeService.rateRecipe(userId, id, body.score, body.comment);
  }
}
