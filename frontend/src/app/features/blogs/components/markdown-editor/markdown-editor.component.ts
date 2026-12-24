import {
    Component,
    computed,
    ElementRef,
    inject,
    input,
    OnInit,
    signal,
    viewChild,
} from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { SafeHtml } from "@angular/platform-browser";
import { MarkdownService } from "../../../../core/markdown/markdown.service";

export type EditorMode = "write" | "preview" | "split";

@Component({
    selector: "app-markdown-editor",
    imports: [ReactiveFormsModule],
    templateUrl: "./markdown-editor.component.html",
})
export class MarkdownEditorComponent implements OnInit {
    private readonly markdown = inject(MarkdownService);

    readonly control = input.required<FormControl<string>>();
    readonly inputId = input("post-content");
    readonly label = input("Content (Markdown)");
    readonly errorText = input("Content is required.");

    private readonly contentTextarea =
        viewChild<ElementRef<HTMLTextAreaElement>>("contentTextarea");

    protected readonly modes: { value: EditorMode; label: string }[] = [
        { value: "write", label: "Write" },
        { value: "split", label: "Split" },
        { value: "preview", label: "Preview" },
    ];

    protected readonly editorMode = signal<EditorMode>("write");
    private readonly draft = signal("");

    protected readonly livePreviewHtml = computed<SafeHtml>(() =>
        this.markdown.render(this.draft())
    );

    ngOnInit(): void {
        const ctrl = this.control();
        this.draft.set(ctrl.value);
        ctrl.valueChanges.subscribe((val) => this.draft.set(val));
    }

    protected applyFormat(prefix: string, suffix = prefix, placeholder = "text"): void {
        const el = this.contentTextarea()?.nativeElement;
        const ctrl = this.control();
        const current = ctrl.value;

        if (!el) {
            ctrl.setValue(`${current}${current ? "\n" : ""}${prefix}${placeholder}${suffix}`);
            ctrl.markAsDirty();
            return;
        }

        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const selected = current.slice(start, end) || placeholder;
        const replacement = `${prefix}${selected}${suffix}`;

        ctrl.setValue(current.slice(0, start) + replacement + current.slice(end));
        ctrl.markAsDirty();

        requestAnimationFrame(() => {
            el.focus();
            const selStart = start + prefix.length;
            el.setSelectionRange(selStart, selStart + selected.length);
        });
    }

    protected applyLinePrefix(prefix: string, placeholder = "line"): void {
        const el = this.contentTextarea()?.nativeElement;
        const ctrl = this.control();
        const current = ctrl.value;

        if (!el) {
            ctrl.setValue(`${current}${current ? "\n" : ""}${prefix}${placeholder}`);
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

        ctrl.setValue(current.slice(0, lineStart) + formatted + current.slice(lineEnd));
        ctrl.markAsDirty();

        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(lineStart, lineStart + formatted.length);
        });
    }
}
