import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";

export interface BlogPost {
    id: string;
    authorId: string;
    authorUsername: string;
    title: string;
    content: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateBlogPostRequest {
    title: string;
    content: string;
}

@Injectable({ providedIn: "root" })
export class BlogsService {
    private readonly http = inject(HttpClient);

    getPosts(): Observable<BlogPost[]> {
        return this.http.get<BlogPost[]>("/api/blogs/");
    }

    createPost(payload: CreateBlogPostRequest): Observable<BlogPost> {
        return this.http.post<BlogPost>("/api/blogs/", payload);
    }

    deletePost(id: string): Observable<void> {
        return this.http.delete<void>(`/api/blogs/${id}`);
    }
}
