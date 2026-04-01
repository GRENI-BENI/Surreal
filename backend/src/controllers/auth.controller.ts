import {
  Body,
  Controller,
  Get,
  Post,
  Route,
  SuccessResponse,
  Tags,
  Security,
  Request
} from "tsoa";
import { AuthService } from "../services/auth.service";
import { User, AuthResponse } from "../models/types";

export interface RegisterDto {
  email: string;
  name: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

@Route("api/auth")
@Tags("Auth")
export class AuthController extends Controller {
  private authService = new AuthService();

  @Post("register")
  @SuccessResponse("201", "Created")
  public async register(@Body() requestBody: RegisterDto): Promise<AuthResponse> {
    this.setStatus(201);
    return this.authService.register(requestBody);
  }

  @Post("login")
  public async login(@Body() requestBody: LoginDto): Promise<AuthResponse> {
    return this.authService.login(requestBody);
  }

  @Security("jwt")
  @Get("me")
  public async getProfile(@Request() request: any): Promise<User> {
    // Assuming expressAuthentication sets decoded token in request.user
    const userId = request.user?.id || (request as any).id; 
    return this.authService.getProfile(userId);
  }
}
