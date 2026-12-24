import { Component, inject, input, output } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { MarkdownEditorComponent } from "../markdown-editor/markdown-editor.component";

export interface PostPayload {
    title: string;
    content: string;
}

@Component({
    selector: "app-post-form",
    imports: [ReactiveFormsModule, MarkdownEditorComponent],
    templateUrl: "./post-form.component.html",
})
export class PostFormComponent {
    private readonly fb = inject(FormBuilder);

    readonly submitting = input(false);
    readonly errorMessage = input<string | null>(null);
    readonly submitPost = output<PostPayload>();

    protected readonly form = this.fb.nonNullable.group({
        title: ["", [Validators.required, Validators.minLength(2)]],
        content: ["", [Validators.required, Validators.minLength(4)]],
    });

    protected onSubmit(): void {
        if (this.form.invalid || this.submitting()) {
            this.form.markAllAsTouched();
            return;
        }
        this.submitPost.emit(this.form.getRawValue());
    }

    resetForm(): void {
        this.form.reset();
    }
}
