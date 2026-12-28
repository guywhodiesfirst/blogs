import { Component, computed, inject, input, OnInit, output, signal } from "@angular/core";
import { ReactionsService } from "../../../../core/reactions/reactions.service";
import { AuthService } from "../../../../core/auth/auth.service";
import { Reaction } from "../../../../core/reactions/reactions.service";

@Component({
    selector: "app-reaction-button",
    templateUrl: "./reaction-button.component.html",
})
export class ReactionButtonComponent implements OnInit {
    private readonly reactions = inject(ReactionsService);
    private readonly auth = inject(AuthService);
    
    readonly blogId = input.required<string>();
    readonly submitting = input(false);

    blogReactions = signal<Reaction[]>([]);
    hasReacted = signal(false);

    ngOnInit(): void {
        this.reactions.getBlogReactions(this.blogId()).subscribe((list) => {
            this.blogReactions.set(list);
        });

        if (this.auth.isAuthenticated()) {
            this.reactions.getUserReaction(this.blogId()).subscribe({
                next: (res) => this.hasReacted.set(res.hasReacted),
                error: (err) => console.log(err),
            })
        }
    }

    toggle(): void {
        if (this.hasReacted()) {
            this.reactions.deleteReaction(this.blogId()).subscribe({
            next: () => {
                const currentUserId = this.auth.user()?.id;
                this.blogReactions.update((list) =>
                    currentUserId ? list.filter((r) => r.userId !== currentUserId) : list.slice(0, -1)
                );
                this.hasReacted.set(false);
            },
            error: (err) => {
                console.error(err);
            },
        });
        }
        else {
            this.reactions.createReaction(this.blogId()).subscribe({
                next: (reaction) => {
                    this.blogReactions.update((list) => [...list, reaction]);
                    this.hasReacted.set(true);
                },
                error: (err) => console.error(err),
            });
        }
    }
}
