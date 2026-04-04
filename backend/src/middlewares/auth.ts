import * as express from "express";
import * as jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export async function expressAuthentication(
    request: express.Request,
    securityName: string,
    scopes?: string[]
): Promise<any> {
  if (securityName === "jwt") {
    const authHeader = request.headers.authorization;
    const token =
        request.body.token ||
        request.query.token ||
        request.headers["x-access-token"] ||
        (authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader);

    if (!token) {
      throw new Error("No token provided");
    }

    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (err) {
      throw err;
    }
  }

  throw new Error("Unknown security name");
}