import { Elysia } from "elysia";
import { blogController } from "../controllers/blogController.ts";
import { verifyAccessToken } from "../auth/authToken.ts";
import type { CreateBlogDto } from "../dtos/createBlogDto.ts";
import type { UpdateBlogDto } from "../dtos/updateBlogDto.ts";

export const blogRoutes = new Elysia({ prefix: "/api/blogs" })
    .get("/", () => blogController.getAll())
    .get("/:id", ({ params }: { params: { id: string } }) => blogController.getById({ params }))
    .post("/", async ({ body, headers, set }) => {
        const actor = await verifyAccessToken(headers.authorization);
        return blogController.create({
            body: body as CreateBlogDto,
            actor,
            set,
        });
    })
    .put("/:id", async ({ params, body, headers }) => {
        const actor = await verifyAccessToken(headers.authorization);
        return blogController.update({
            params,
            body: body as UpdateBlogDto,
            actor,
        });
    })
    .delete("/:id", async ({ params, headers, set }) => {
        const actor = await verifyAccessToken(headers.authorization);
        return blogController.delete({ params, actor, set });
    });
