import { Component, computed, inject, input, output } from "@angular/core";
import { SafeHtml } from "@angular/platform-browser";
import { BlogPost } from "../../../../core/blogs/blogs.service";
import { MarkdownService } from "../../../../core/markdown/markdown.service";

@Component({
    selector: "app-post-card",
    templateUrl: "./post-card.component.html",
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
