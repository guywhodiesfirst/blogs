import { HttpErrorResponse } from "@angular/common/http";
import { Component, inject, OnInit, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { AuthService } from "../../core/auth/auth.service";
import { BlogPost, BlogsService } from "../../core/blogs/blogs.service";

@Component({
    selector: "app-blogs-page",
    imports: [ReactiveFormsModule],
    templateUrl: "./blogs-page.component.html",
})
export class BlogsPageComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly blogs = inject(BlogsService);
    protected readonly auth = inject(AuthService);

    protected readonly posts = signal<BlogPost[]>([]);
    protected readonly loading = signal(false);
    protected readonly submitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);

    protected readonly form = this.fb.nonNullable.group({
        title: ["", [Validators.required, Validators.minLength(2)]],
        content: ["", [Validators.required, Validators.minLength(4)]],
    });

    ngOnInit(): void {
        this.loadPosts();
    }

    protected loadPosts(): void {
        this.loading.set(true);
        this.errorMessage.set(null);

        this.blogs.getPosts().subscribe({
            next: (items) => {
                this.loading.set(false);
                this.posts.set(Array.isArray(items) ? items : []);
            },
            error: (err: HttpErrorResponse) => {
                this.loading.set(false);
                this.errorMessage.set(this.resolveError(err, "Unable to load posts right now."));
            },
        });
    }

    protected onCreatePost(): void {
        if (this.form.invalid || this.submitting()) {
            this.form.markAllAsTouched();
            return;
        }

        this.submitting.set(true);
        this.errorMessage.set(null);

        this.blogs.createPost(this.form.getRawValue()).subscribe({
            next: (created) => {
                this.submitting.set(false);
                this.form.reset();
                if (created && created.title) {
                    this.posts.update((list) => [created, ...list]);
                } else {
                    this.loadPosts();
                }
            },
            error: (err: HttpErrorResponse) => {
                this.submitting.set(false);
                this.errorMessage.set(this.resolveError(err, "Unable to publish post. Try again."));
            },
        });
    }

    protected onDeletePost(id: string): void {
        this.errorMessage.set(null);

        this.blogs.deletePost(id).subscribe({
            next: () => {
                this.posts.update((list) => list.filter((post) => post.id !== id));
            },
            error: (err: HttpErrorResponse) => {
                this.errorMessage.set(this.resolveError(err, "Unable to delete post. Try again."));
            },
        });
    }

    protected canDelete(post: BlogPost): boolean {
        const currentUserId = this.auth.user()?.id;
        if (!currentUserId) return false;
        return post.authorId === currentUserId || post.authorId === currentUserId;
    }

    private resolveError(err: HttpErrorResponse, fallback: string): string {
        if (err.status === 0) {
            return "Unable to connect right now. Check your connection and try again.";
        }
        if (err.status === 401) {
            return "Your session has expired. Please sign in again.";
        }
        if (err.status === 403) {
            return "You do not have permission to perform this action.";
        }
        if (err.status >= 500) {
            return "Something went wrong on our side. Please try again later.";
        }

        const message =
            typeof err.error === "object" && err.error !== null && "message" in err.error
                ? (err.error as { message?: unknown }).message
                : null;

        if (Array.isArray(message)) {
            const text = message.filter((m): m is string => typeof m === "string").join(", ");
            if (text) return text;
        }
        if (typeof message === "string" && message.trim()) {
            return message;
        }

        return fallback;
    }
}
