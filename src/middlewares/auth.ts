import * as express from "express";
import { Request, Response, NextFunction } from "express";

export function expressAuthentication(
  request: express.Request,
  securityName: string,
  scopes?: string[]
): Promise<any> {
  if (securityName === "jwt") {
    const token =
      request.body.token ||
      request.query.token ||
      request.headers["x-access-token"] ||
      (request.headers.authorization ? request.headers.authorization.split(' ')[1] : undefined);

    return new Promise((resolve, reject) => {
      if (!token) {
        reject(new Error("No token provided"));
      }
      
      import("jsonwebtoken").then(jwt => {
        jwt.verify(token, process.env.JWT_SECRET || 'secret', function (err: any, decoded: any) {
          if (err) {
            reject(err);
          } else {
            resolve(decoded);
          }
        });
      });
    });
  }
  return Promise.reject(new Error("Unknown security name"));
}
