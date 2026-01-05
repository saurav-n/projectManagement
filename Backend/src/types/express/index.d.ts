// Remove the import from express since we're extending it
import File from "../file";

declare module "express-serve-static-core" {
  interface Request {
    user?: {
      id: string;
      email: string;
    }
    files?: File[];
    file?: File;
  }
}

// Export the extended Request type
export type { Request } from "express-serve-static-core";