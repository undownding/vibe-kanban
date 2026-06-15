import { z } from "@hono/zod-openapi";

/** Standard error body returned by the API. */
export const ErrorSchema = z
  .object({
    error: z.string().openapi({ example: "Not found" }),
  })
  .openapi("Error");

/** Optional list of related URLs attached to issues and comments. */
export const UrlsSchema = z
  .array(z.string().url())
  .openapi({ example: ["https://example.com/spec"] });

/** Pagination query shared by list endpoints. */
export const PaginationQuery = z.object({
  limit: z.coerce.number().int().min(1).max(500).optional().openapi({ example: 20 }),
  offset: z.coerce.number().int().min(0).optional().openapi({ example: 0 }),
});
