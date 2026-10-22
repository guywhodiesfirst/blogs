import { Blog } from "../models/BlogModel.ts";
import type { IBlog } from "../models/BlogModel.ts";
import type { CreateBlogDto } from "../dtos/createBlogDto.ts";
import type { UpdateBlogDto } from "../dtos/updateBlogDto.ts";
import type { BlogResponseDto } from "../dtos/blogResponseDto.ts";

export class BlogService {
    private mapToDto(blog: IBlog): BlogResponseDto {
        return {
            id: blog._id.toString(),
            title: blog.title,
            content: blog.content,
            createdAt: blog.createdAt,
            updatedAt: blog.updatedAt,
        };
    }

    async getAll(): Promise<BlogResponseDto[]> {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        return blogs.map((blog: IBlog) => this.mapToDto(blog));
    }

    async getById(id: string): Promise<BlogResponseDto> {
        const blog = await Blog.findById(id);
        if (!blog) {
            throw new Error("Blog with this ID does not exist!");
        }
        return this.mapToDto(blog);
    }

    async create(dto: CreateBlogDto): Promise<BlogResponseDto> {
        const cleanTitle = dto.title.trim();
        const cleanContent = dto.content.trim();

        const existing = await Blog.findOne({ title: cleanTitle });
        if (existing) {
            throw new Error("Blog with this title already exists!");
        }

        const newBlog = new Blog({
            title: cleanTitle,
            content: cleanContent,
        });

        await newBlog.save();
        return this.mapToDto(newBlog);
    }

    async update(id: string, dto: UpdateBlogDto): Promise<BlogResponseDto> {
        const blog = await Blog.findById(id);
        if (!blog) {
            throw new Error("Blog with this ID does not exist!");
        }

        if (dto.title !== undefined) {
            const cleanTitle = dto.title.trim();
            if (cleanTitle !== blog.title) {
                const existing = await Blog.findOne({ title: cleanTitle });
                if (existing) {
                    throw new Error("Blog with this title already exists!");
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

    async delete(id: string): Promise<void> {
        const blog = await Blog.findById(id);
        if (!blog) {
            throw new Error("Blog with this ID does not exist!");
        }

        await Blog.deleteOne({ _id: id });
    }
}

export const blogService = new BlogService();
