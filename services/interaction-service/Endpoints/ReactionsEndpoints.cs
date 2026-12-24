using InteractionService.Data;
using InteractionService.Data.Models;
using InteractionService.Dtos.Reactions;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace InteractionService.Endpoints;

public static class ReactionsEndpoints
{
    public static RouteGroupBuilder MapReactionsEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/{postId}", async (InteractionsDbContext db, string postId, CancellationToken ct) =>
            await db.Reactions
                .AsNoTracking()
                .Where(r => r.PostId == postId)
                .ToListAsync(ct));

        group.MapGet("/{userId}/{postId}", async (InteractionsDbContext db, Guid userId, string postId, CancellationToken ct) =>
        {
            var reaction = await db.Reactions.FindAsync([userId, postId], ct);
            return reaction is not null
                ? Results.Ok(reaction)
                : Results.NotFound(new { error = "Reaction not found." });
        });

        group.MapPost("/{postId}", async (
            InteractionsDbContext db,
            CreateReactionDto dto,
            string postId,
            CancellationToken ct) =>
        {
            if (await db.Reactions.FindAsync([dto.UserId, postId], ct) is not null)
            {
                return Results.Conflict(new { error = "User has already reacted to this post." });
            }

            var reaction = new Reaction
            {
                UserId = dto.UserId,
                PostId = postId
            };

            db.Reactions.Add(reaction);

            try
            {
                await db.SaveChangesAsync(ct);
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
            {
                return Results.Conflict(new { error = "User has already reacted to this post." });
            }

            return Results.Created($"/api/reactions/{reaction.UserId}/{reaction.PostId}", reaction);
        });

        group.MapDelete("/{userId}/{postId}", async (InteractionsDbContext db, Guid userId, string postId, CancellationToken ct) =>
        {
            var reaction = await db.Reactions.FindAsync([userId, postId], ct);
            if (reaction is null)
            {
                return Results.NotFound(new { error = "Reaction not found." });
            }

            db.Reactions.Remove(reaction);
            await db.SaveChangesAsync(ct);
            return Results.NoContent();
        });

        return group;
    }
}
