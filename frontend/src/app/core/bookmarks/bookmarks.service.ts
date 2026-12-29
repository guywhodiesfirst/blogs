import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";

export interface Bookmark {
    userId: string;
    blogId: string;
}

@Injectable({ providedIn: "root" })
export class BookmarksService {
    private readonly http = inject(HttpClient);

    getUserBookmark(blogId: string): Observable<{ hasBookmarked: boolean }> {
        return this.http.get<{ hasBookmarked: boolean }>(`/api/blogs/${blogId}/bookmarks/me`);
    }

    createBookmark(blogId: string): Observable<Bookmark> {
        return this.http.post<Bookmark>(`/api/blogs/${blogId}/bookmarks`, null);
    }

    deleteBookmark(blogId: string): Observable<void> {
        return this.http.delete<void>(`/api/blogs/${blogId}/bookmarks/me`);
    }
}
