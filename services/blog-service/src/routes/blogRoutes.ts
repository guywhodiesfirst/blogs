import { Elysia } from "elysia";
import { blogController } from "../controllers/blogController.ts";

export const blogRoutes = new Elysia({ prefix: "/api/blogs" })
    .get("/", () => blogController.getAll())
    .get("/:id", (context: { params: { id: string } }) => blogController.getById(context))
    .post("/", (context: { body: any; set: any }) => blogController.create(context))
    .put("/:id", (context: { params: { id: string }; body: any }) => blogController.update(context))
    .delete("/:id", (context: { params: { id: string }; set: any }) =>
        blogController.delete(context)
    );
