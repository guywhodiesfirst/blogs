import { Schema, model, Document } from "mongoose";

export interface IBlog extends Document {
    authorId: string;
    authorUsername: string;
    title: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
    pendingEvent: "blog.published" | "blog.deleted" | null;
}

const blogSchema = new Schema<IBlog>(
    {
        authorId: {
            type: String,
            required: true,
            index: true,
        },
        authorUsername: {
            type: String,
            required: true,
            trim: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        content: {
            type: String,
            required: true,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
        pendingEvent: {
            type: String,
            enum: ["blog.published", "blog.deleted", null],
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

export const Blog = model<IBlog>("Blog", blogSchema);
