import { Component, inject, input, OnInit, signal } from "@angular/core"
import { BookmarksService } from "../../../../core/bookmarks/bookmarks.service"

@Component({
    selector: "app-bookmark-button",
    templateUrl: "./bookmark-button.component.html"
})
export class BookmarkButtonComponent implements OnInit {
    private readonly bookmarks = inject(BookmarksService);

    readonly blogId = input.required<string>();

    hasBookmarked = signal<boolean>(false);
    
    ngOnInit(): void {
        this.bookmarks.getUserBookmark(this.blogId()).subscribe((value) => {
            this.hasBookmarked.set(value.hasBookmarked);
        })
    }

    toggle() : void {
        if (this.hasBookmarked()) {
            this.bookmarks.deleteBookmark(this.blogId()).subscribe({
                next: () => this.hasBookmarked.set(false),
                error: (err) => console.error(err),
            });
        } else {
            this.bookmarks.createBookmark(this.blogId()).subscribe({
                next: () => this.hasBookmarked.set(true),
                error: (err) => console.error(err),
            });
        }
    }
}