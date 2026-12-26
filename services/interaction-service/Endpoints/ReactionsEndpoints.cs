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
        group.MapGet("/", async (InteractionsDbContext db, string blogId, CancellationToken ct) =>
            await db.Reactions
                .AsNoTracking()
                .Where(r => r.BlogId == blogId)
                .ToListAsync(ct));

        group.MapGet("/{userId:guid}", async (InteractionsDbContext db, Guid userId, string blogId, CancellationToken ct) =>
        {
            var reaction = await db.Reactions.FindAsync([userId, blogId], ct);
            return reaction is not null
                ? Results.Ok(reaction)
                : Results.NotFound(new { error = "Reaction not found." });
        });

        group.MapPost("/", async (
            InteractionsDbContext db,
            CreateReactionDto dto,
            string blogId,
            CancellationToken ct) =>
        {
            if (await db.Reactions.FindAsync([dto.UserId, blogId], ct) is not null)
            {
                return Results.Conflict(new { error = "User has already reacted to this post." });
            }

            var reaction = new Reaction
            {
                UserId = dto.UserId,
                BlogId = blogId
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

            return Results.Created($"/api/{blogId}/reactions/{reaction.UserId}", reaction);
        });

        group.MapDelete("/{userId:guid}", async (InteractionsDbContext db, Guid userId, string blogId, CancellationToken ct) =>
        {
            var reaction = await db.Reactions.FindAsync([userId, blogId], ct);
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
