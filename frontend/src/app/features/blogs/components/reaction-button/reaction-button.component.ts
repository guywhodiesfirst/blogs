import { Component, computed, inject, input, OnInit, output, signal } from "@angular/core";
import { ReactionsService } from "../../../../core/reactions/reactions.service";
import { AuthService } from "../../../../core/auth/auth.service";
import { ReactionSummary } from "../../../../core/reactions/reactions.service";

@Component({
    selector: "app-reaction-button",
    templateUrl: "./reaction-button.component.html",
})
export class ReactionButtonComponent implements OnInit {
    private readonly reactions = inject(ReactionsService);
    private readonly auth = inject(AuthService);

    readonly blogId = input.required<string>();
    readonly submitting = input(false);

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
                    const currentUserId = this.auth.user()?.id;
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
                next: (reaction) => {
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
