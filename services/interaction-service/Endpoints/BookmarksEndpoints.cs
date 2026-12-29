using System.Net;
using System.Security.Claims;
using InteractionService.Data;
using InteractionService.Data.Models;
using InteractionService.Exceptions;
using InteractionService.Extensions;
using InteractionService.Helpers;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace InteractionService.Endpoints;

public static class BookmarksEndpoints
{
    public static RouteGroupBuilder MapBookmarksEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/me", async (InteractionsDbContext db, ClaimsPrincipal user, string blogId, CancellationToken ct) =>
        {
            var userId = user.GetUserId();
            var hasBookmarked = await db.Bookmarks
                .AnyAsync(b => b.BlogId == blogId && b.UserId == userId, ct);

            return Results.Ok(new { hasBookmarked });
        });

        group.MapPost("/", async (InteractionsDbContext db, ClaimsPrincipal user, string blogId, CancellationToken ct) =>
        {
            await db.EnsureBlogExists(blogId, ct);

            var bookmark = new Bookmark { UserId = user.GetUserId(), BlogId = blogId };
            db.Bookmarks.Add(bookmark);

            try
            {
                await db.SaveChangesAsync(ct);
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
            {
                throw new ApiException("User has already bookmarked this post.", HttpStatusCode.Conflict);
            }

            return Results.Created($"/api/{blogId}/bookmarks/me", bookmark);
        });

        group.MapDelete("/me", async (InteractionsDbContext db, ClaimsPrincipal user, string blogId, CancellationToken ct) =>
        {
            var userId = user.GetUserId();
            var deleted = await db.Bookmarks
                .Where(r => r.UserId == userId && r.BlogId == blogId)
                .ExecuteDeleteAsync(ct);

            if (deleted == 0)
                throw new ApiException("Bookmark not found.", HttpStatusCode.NotFound);

            return Results.NoContent();
        });

        return group;
    }
}
