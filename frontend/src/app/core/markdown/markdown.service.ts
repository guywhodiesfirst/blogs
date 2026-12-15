import { inject, Injectable } from "@angular/core";
import { DomSanitizer, SafeHtml } from "@angular/platform-browser";
import { marked } from "marked";

marked.setOptions({
    gfm: true,
    breaks: true,
});

@Injectable({ providedIn: "root" })
export class MarkdownService {
    private readonly sanitizer = inject(DomSanitizer);

    render(markdown: string | null | undefined): SafeHtml {
        if (!markdown) {
            return this.sanitizer.bypassSecurityTrustHtml("");
        }

        const rawHtml = marked.parse(markdown, { async: false });
        const sanitized = this.stripUnsafeTagsAndProtocols(rawHtml);
        return this.sanitizer.bypassSecurityTrustHtml(sanitized);
    }

    private stripUnsafeTagsAndProtocols(html: string): string {
        return html
            .replace(
                /<\s*(script|iframe|object|embed|form|style|link|meta)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi,
                ""
            )
            .replace(/<\s*(script|iframe|object|embed|form|style|link|meta)[^>]*\/?>/gi, "")
            .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
            .replace(/(href|src)\s*=\s*("|')\s*javascript:[\s\S]*?\2/gi, "$1=$2#$2");
    }
}
