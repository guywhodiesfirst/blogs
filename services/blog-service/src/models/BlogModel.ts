import { Schema, model, Document } from "mongoose";

export interface IBlog extends Document {
    authorId: string;
    authorUsername: string;
    title: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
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
    },
    {
        timestamps: true,
    }
);

export const Blog = model<IBlog>("Blog", blogSchema);
