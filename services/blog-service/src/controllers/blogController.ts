import mongoose from "mongoose";
import { blogService, BlogService } from "../services/blogService.ts";
import type { CreateBlogDto } from "../dtos/createBlogDto.ts";
import type { UpdateBlogDto } from "../dtos/updateBlogDto.ts";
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

    create = async ({ body, set }: { body: CreateBlogDto; set: any }) => {
        const result = await this.blogService.create(body);
        set.status = 201;
        return result;
    };

    update = async ({ params, body }: { params: { id: string }; body: UpdateBlogDto }) => {
        const { id } = params;
        if (!Types.ObjectId.isValid(id)) {
            throw ApiError.ValidationError("Incorrect ID format");
        }

        return await this.blogService.update(id, body);
    };

    delete = async ({ params, set }: { params: { id: string }; set: any }) => {
        const { id } = params;
        if (!Types.ObjectId.isValid(id)) {
            throw ApiError.ValidationError("Incorrect ID format");
        }

        await this.blogService.delete(id);
        set.status = 204;
        return;
    };
}

export const blogController = new BlogController(blogService);
