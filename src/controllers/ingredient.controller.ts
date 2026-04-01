import { Controller, Get, Route, Tags, Path } from "tsoa";
import { IngredientService } from "../services/ingredient.service";
import { Ingredient } from "../models/types";

@Route("api/ingredients")
@Tags("Ingredients")
export class IngredientController extends Controller {
  private ingredientService = new IngredientService();

  @Get()
  public async getAllIngredients(): Promise<Ingredient[]> {
    return this.ingredientService.getAllIngredients();
  }

  @Get("{id}/substitutes")
  public async getSubstitutes(@Path() id: string): Promise<any[]> {
    return this.ingredientService.getSubstitutes(id);
  }
}
