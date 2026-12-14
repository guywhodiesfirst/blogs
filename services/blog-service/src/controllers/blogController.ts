import mongoose from "mongoose";
import { blogService, BlogService } from "../services/blogService.ts";
import type { CreateBlogDto } from "../dtos/createBlogDto.ts";
import type { UpdateBlogDto } from "../dtos/updateBlogDto.ts";
import type { AuthTokenPayload } from "../auth/authToken.ts";
import ApiError from "../errors/ApiError.ts";

const { Types } = mongoose;

export class BlogController {
    constructor(private blogService: BlogService) {}

    getAll = async () => {
        return await this.blogService.getAll();
    };

    getById = async ({ params }: { params: { id: string } }) => {
        const { id } = params;
        if (!Types.ObjectId.isValid(id)) {
            throw ApiError.ValidationError("Incorrect ID format");
        }

        return await this.blogService.getById(id);
    };

    create = async ({
        body,
        actor,
        set,
    }: {
        body: CreateBlogDto;
        actor: AuthTokenPayload;
        set: any;
    }) => {
        const result = await this.blogService.create(body, actor);
        set.status = 201;
        return result;
    };

    update = async ({
        params,
        body,
        actor,
    }: {
        params: { id: string };
        body: UpdateBlogDto;
        actor: AuthTokenPayload;
    }) => {
        const { id } = params;
        if (!Types.ObjectId.isValid(id)) {
            throw ApiError.ValidationError("Incorrect ID format");
        }

        return await this.blogService.update(id, body, actor);
    };

    delete = async ({
        params,
        actor,
        set,
    }: {
        params: { id: string };
        actor: AuthTokenPayload;
        set: any;
    }) => {
        const { id } = params;
        if (!Types.ObjectId.isValid(id)) {
            throw ApiError.ValidationError("Incorrect ID format");
        }

        await this.blogService.delete(id, actor);
        set.status = 204;
        return;
    };
}

export const blogController = new BlogController(blogService);
