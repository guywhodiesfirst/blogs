import { Component, inject, input, OnInit, signal } from "@angular/core";
import { ReactionsService, ReactionSummary } from "../../../../core/reactions/reactions.service";

@Component({
    selector: "app-reaction-button",
    templateUrl: "./reaction-button.component.html",
})
export class ReactionButtonComponent implements OnInit {
    private readonly reactions = inject(ReactionsService);

    readonly blogId = input.required<string>();

    reactionSummary = signal<ReactionSummary>({ count: 0, hasReacted: false });

    ngOnInit(): void {
        this.reactions.getReactionSummary(this.blogId()).subscribe((summary) => {
            this.reactionSummary.set(summary);
        });
    }

    toggle(): void {
        if (this.reactionSummary().hasReacted) {
            this.reactions.deleteReaction(this.blogId()).subscribe({
                next: () => {
                    this.reactionSummary.update((summary) => ({
                        ...summary,
                        count: Math.max(0, summary.count - 1),
                        hasReacted: false,
                    }));
                },
                error: (err) => {
                    console.error(err);
                },
            });
        } else {
            this.reactions.createReaction(this.blogId()).subscribe({
                next: () => {
                    this.reactionSummary.update((summary) => ({
                        ...summary,
                        count: summary.count + 1,
                        hasReacted: true,
                    }));
                },
                error: (err) => console.error(err),
            });
        }
    }
}
