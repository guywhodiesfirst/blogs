import { HttpErrorResponse } from "@angular/common/http";
import { Component, computed, ElementRef, inject, OnInit, signal, viewChild } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { SafeHtml } from "@angular/platform-browser";
import { AuthService } from "../../core/auth/auth.service";
import { BlogPost, BlogsService } from "../../core/blogs/blogs.service";
import { MarkdownService } from "../../core/markdown/markdown.service";

type EditorMode = "write" | "preview" | "split";

@Component({
    selector: "app-blogs-page",
    imports: [ReactiveFormsModule],
    templateUrl: "./blogs-page.component.html",
})
export class BlogsPageComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly blogs = inject(BlogsService);
    private readonly markdown = inject(MarkdownService);
    protected readonly auth = inject(AuthService);

    private readonly contentTextarea =
        viewChild<ElementRef<HTMLTextAreaElement>>("contentTextarea");

    protected readonly posts = signal<BlogPost[]>([]);
    protected readonly loading = signal(false);
    protected readonly submitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);
    protected readonly editorMode = signal<EditorMode>("write");

    private readonly draftContent = signal("");

    protected readonly form = this.fb.nonNullable.group({
        title: ["", [Validators.required, Validators.minLength(2)]],
        content: ["", [Validators.required, Validators.minLength(4)]],
    });

    protected readonly livePreviewHtml = computed<SafeHtml>(() =>
        this.markdown.render(this.draftContent())
    );

    protected readonly renderedPosts = computed(() =>
        this.posts().map((post) => ({
            post,
            html: this.markdown.render(post.content),
        }))
    );

    constructor() {
        this.draftContent.set(this.form.controls.content.value);
        this.form.controls.content.valueChanges.subscribe((val) => {
            this.draftContent.set(val);
        });
    }

    ngOnInit(): void {
        this.loadPosts();
    }

    protected setEditorMode(mode: EditorMode): void {
        this.editorMode.set(mode);
    }

    protected applyFormat(prefix: string, suffix = prefix, placeholder = "text"): void {
        const el = this.contentTextarea()?.nativeElement;
        const ctrl = this.form.controls.content;
        const current = ctrl.value;

        if (!el) {
            const next = `${current}${current ? "\n" : ""}${prefix}${placeholder}${suffix}`;
            ctrl.setValue(next);
            ctrl.markAsDirty();
            return;
        }

        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const selected = current.slice(start, end) || placeholder;
        const replacement = `${prefix}${selected}${suffix}`;

        const nextValue = current.slice(0, start) + replacement + current.slice(end);
        ctrl.setValue(nextValue);
        ctrl.markAsDirty();

        requestAnimationFrame(() => {
            el.focus();
            const selStart = start + prefix.length;
            const selEnd = selStart + selected.length;
            el.setSelectionRange(selStart, selEnd);
        });
    }

    protected applyLinePrefix(prefix: string, placeholder = "line"): void {
        const el = this.contentTextarea()?.nativeElement;
        const ctrl = this.form.controls.content;
        const current = ctrl.value;

        if (!el) {
            const next = `${current}${current ? "\n" : ""}${prefix}${placeholder}`;
            ctrl.setValue(next);
            ctrl.markAsDirty();
            return;
        }

        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const lineStart = current.lastIndexOf("\n", start - 1) + 1;
        const lineEndIdx = current.indexOf("\n", end);
        const lineEnd = lineEndIdx === -1 ? current.length : lineEndIdx;

        const block = current.slice(lineStart, lineEnd) || placeholder;
        const formatted = block
            .split("\n")
            .map((line) => `${prefix}${line}`)
            .join("\n");

        const nextValue = current.slice(0, lineStart) + formatted + current.slice(lineEnd);
        ctrl.setValue(nextValue);
        ctrl.markAsDirty();

        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(lineStart, lineStart + formatted.length);
        });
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
                this.draftContent.set("");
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
        return post.authorId === currentUserId;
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
