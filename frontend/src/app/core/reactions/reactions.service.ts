import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";

export interface Reaction {
    userId: string;
    blogId: string;
}

@Injectable({ providedIn: "root"})
export class ReactionsService {
    private readonly http = inject(HttpClient);

    getBlogReactions(blogId: string) : Observable<Reaction[]> {
        return this.http.get<Reaction[]>(`/api/blogs/${blogId}/reactions/`);
    }

    getUserReaction(blogId: string) : Observable<{ hasReacted: boolean }> {
        return this.http.get<{ hasReacted: boolean }>(`/api/blogs/${blogId}/reactions/me`);
    }

    createReaction(blogId: string) : Observable<Reaction> {
        return this.http.post<Reaction>(`/api/blogs/${blogId}/reactions`, null);
    }

    deleteReaction(blogId: string) : Observable<void> {
        return this.http.delete<void>(`/api/blogs/${blogId}/reactions/me`);
    }
}