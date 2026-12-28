import { Blog } from "../models/BlogModel.ts";
import type { IBlog } from "../models/BlogModel.ts";
import type { CreateBlogDto } from "../dtos/createBlogDto.ts";
import type { UpdateBlogDto } from "../dtos/updateBlogDto.ts";
import type { BlogResponseDto } from "../dtos/blogResponseDto.ts";
import type { AuthTokenPayload } from "../auth/authToken.ts";
import ApiError from "../errors/ApiError.ts";

export class BlogService {
    private mapToDto(blog: IBlog): BlogResponseDto {
        return {
            id: blog._id.toString(),
            authorId: blog.authorId,
            authorUsername: blog.authorUsername,
            title: blog.title,
            content: blog.content,
            createdAt: blog.createdAt,
            updatedAt: blog.updatedAt,
        };
    }

    async getAll(): Promise<BlogResponseDto[]> {
        const blogs = await Blog.find({ deletedAt: null }).sort({ createdAt: -1 });
        return blogs.map((blog: IBlog) => this.mapToDto(blog));
    }

    async getById(id: string): Promise<BlogResponseDto> {
        const blog = await Blog.findOne({ _id: id, deletedAt: null });
        if (!blog) {
            throw ApiError.NotFound("Blog with this ID does not exist!");
        }
        return this.mapToDto(blog);
    }

    async create(dto: CreateBlogDto, actor: AuthTokenPayload): Promise<BlogResponseDto> {
        if (!actor?.sub) {
            throw ApiError.Unauthorized("Authentication required");
        }

        const cleanTitle = dto.title.trim();
        const cleanContent = dto.content.trim();

        const existing = await Blog.findOne({ title: cleanTitle, deletedAt: null });
        if (existing) {
            throw ApiError.BadRequest("Blog with this title already exists!");
        }

        const newBlog = new Blog({
            authorId: actor.sub,
            authorUsername: actor.username,
            title: cleanTitle,
            content: cleanContent,
            pendingEvent: "blog.published",
        });

        await newBlog.save();
        return this.mapToDto(newBlog);
    }

    async update(
        id: string,
        dto: UpdateBlogDto,
        actor: AuthTokenPayload
    ): Promise<BlogResponseDto> {
        if (!actor?.sub) {
            throw ApiError.Unauthorized("Authentication required");
        }

        const blog = await Blog.findById(id);
        if (!blog) {
            throw ApiError.NotFound("Blog with this ID does not exist!");
        }

        if (blog.authorId !== actor.sub) {
            throw ApiError.Forbidden("You can only edit your own blog posts!");
        }

        if (dto.title !== undefined) {
            const cleanTitle = dto.title.trim();
            if (cleanTitle !== blog.title) {
                const existing = await Blog.findOne({
                    title: cleanTitle,
                    _id: { $ne: blog._id },
                    deletedAt: null,
                });
                if (existing) {
                    throw ApiError.BadRequest("Blog with this title already exists!");
                }
                blog.title = cleanTitle;
            }
        }

        if (dto.content !== undefined) {
            blog.content = dto.content.trim();
        }

        await blog.save();
        return this.mapToDto(blog);
    }

    async delete(id: string, actor: AuthTokenPayload): Promise<void> {
        if (!actor?.sub) {
            throw ApiError.Unauthorized("Authentication required");
        }

        const blog = await Blog.findById(id);
        if (!blog) {
            throw ApiError.NotFound("Blog with this ID does not exist!");
        }

        if (blog.authorId !== actor.sub) {
            throw ApiError.Forbidden("You can only delete your own blog posts!");
        }

        blog.deletedAt = new Date();
        blog.pendingEvent = "blog.deleted";
        await blog.save();
    }
}

export const blogService = new BlogService();
