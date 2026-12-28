import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";

export interface Reaction {
    userId: string;
    blogId: string;
}

export interface ReactionSummary {
    count: number;
    hasReacted: boolean;
}

@Injectable({ providedIn: "root" })
export class ReactionsService {
    private readonly http = inject(HttpClient);

    getReactionSummary(blogId: string): Observable<ReactionSummary> {
        return this.http.get<ReactionSummary>(`/api/blogs/${blogId}/reactions`);
    }

    createReaction(blogId: string): Observable<Reaction> {
        return this.http.post<Reaction>(`/api/blogs/${blogId}/reactions`, null);
    }

    deleteReaction(blogId: string): Observable<void> {
        return this.http.delete<void>(`/api/blogs/${blogId}/reactions/me`);
    }
}
