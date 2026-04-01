import { Controller, Get, Post, Delete, Route, Tags, Path, Security, Request } from "tsoa";
import { UserService } from "../services/user.service";

@Route("api/users")
@Tags("Users")
export class UserController extends Controller {
  private userService = new UserService();

  @Security("jwt")
  @Get("me/allergies")
  public async getAllergies(@Request() request: any): Promise<any[]> {
    const userId = request.user?.id || (request as any).id;
    return this.userService.getAllergies(userId);
  }

  @Security("jwt")
  @Post("me/allergies/{ingredientId}")
  public async addAllergy(@Path() ingredientId: string, @Request() request: any): Promise<void> {
    const userId = request.user?.id || (request as any).id;
    await this.userService.addAllergy(userId, ingredientId);
  }

  @Security("jwt")
  @Delete("me/allergies/{ingredientId}")
  public async removeAllergy(@Path() ingredientId: string, @Request() request: any): Promise<void> {
    const userId = request.user?.id || (request as any).id;
    await this.userService.removeAllergy(userId, ingredientId);
  }

  @Security("jwt")
  @Get("me/saved-recipes")
  public async getSavedRecipes(@Request() request: any): Promise<any[]> {
    const userId = request.user?.id || (request as any).id;
    return this.userService.getSavedRecipes(userId);
  }
}
