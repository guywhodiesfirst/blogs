import { Component, computed, inject, input, output } from "@angular/core";
import { SafeHtml } from "@angular/platform-browser";
import { BlogPost } from "../../../../core/blogs/blogs.service";
import { MarkdownService } from "../../../../core/markdown/markdown.service";
import { ReactionButtonComponent } from "../reaction-button/reaction-button.component";
import { BookmarkButtonComponent } from "../bookmark-button/bookmark-button.component";

@Component({
    selector: "app-post-card",
    templateUrl: "./post-card.component.html",
    imports: [ReactionButtonComponent, BookmarkButtonComponent],
})
export class PostCardComponent {
    private readonly markdown = inject(MarkdownService);

    readonly post = input.required<BlogPost>();
    readonly canDelete = input(false);
    readonly delete = output<string>();

    protected readonly renderedHtml = computed<SafeHtml>(() =>
        this.markdown.render(this.post().content)
    );
}
