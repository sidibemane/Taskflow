import "dotenv/config";
import { defineConfig } from "@prisma/config";

export default defineConfig({
  schema: "./prisma/schema.prisma",
  datasource: {
    provider: "postgresql",
    url: process.env.DATABASE_URL!, // maintenant .env sera chargé
  },
  migrations: {
    path: "./prisma/migrations",
  },
});
