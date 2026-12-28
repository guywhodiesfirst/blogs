using System.Net;
using System.Security.Claims;
using InteractionService.Data;
using InteractionService.Data.Models;
using InteractionService.Dtos;
using InteractionService.Exceptions;
using InteractionService.Extensions;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace InteractionService.Endpoints;

public static class ReactionsEndpoints
{
    public static RouteGroupBuilder MapReactionsEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/", async (InteractionsDbContext db, ClaimsPrincipal? user, string blogId, CancellationToken ct) =>
        {
            var count = await db.Reactions
                .AsNoTracking()
                .CountAsync(r => r.BlogId == blogId, ct);

            var hasReacted = false;
            if (user?.Identity?.IsAuthenticated == true)
            {
                var userId = user.GetUserId();
                hasReacted = await db.Reactions
                    .AsNoTracking()
                    .AnyAsync(r => r.BlogId == blogId && r.UserId == userId, ct);
            }

            return Results.Ok(new ReactionSummary { Count = count, HasReacted = hasReacted });
        })
        .AllowAnonymous();

        group.MapPost("/", async (InteractionsDbContext db, ClaimsPrincipal user, string blogId, CancellationToken ct) =>
        {
            var blogExists = await db.KnownBlogs.
                AnyAsync(b => b.BlogId == blogId && !b.IsDeleted, ct);
            
            if (!blogExists)
            {
                throw new ApiException("Blog not found.", HttpStatusCode.NotFound);
            }

            var reaction = new Reaction { UserId = user.GetUserId(), BlogId = blogId };
            db.Reactions.Add(reaction);

            try
            {
                await db.SaveChangesAsync(ct);
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
            {
                throw new ApiException("User has already reacted to this post.", HttpStatusCode.Conflict);
            }

            return Results.Created($"/api/{blogId}/reactions/me", reaction);
        });

        group.MapDelete("/me", async (InteractionsDbContext db, ClaimsPrincipal user, string blogId, CancellationToken ct) =>
        {
            var userId = user.GetUserId();
            var deleted = await db.Reactions
                .Where(r => r.UserId == userId && r.BlogId == blogId)
                .ExecuteDeleteAsync(ct);

            if (deleted == 0)
                throw new ApiException("Reaction not found.", HttpStatusCode.NotFound);

            return Results.NoContent();
        });

        return group;
    }
}