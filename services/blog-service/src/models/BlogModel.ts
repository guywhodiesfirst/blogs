import { Schema, model, Document } from "mongoose";

export interface IBlog extends Document {
    title: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

const blogSchema = new Schema<IBlog>(
    {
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
