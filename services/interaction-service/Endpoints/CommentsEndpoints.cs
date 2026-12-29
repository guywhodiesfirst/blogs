using System.Net;
using System.Security.Claims;
using InteractionService.Data;
using InteractionService.Data.Models;
using InteractionService.Dtos.Comments;
using InteractionService.Exceptions;
using InteractionService.Extensions;
using Microsoft.EntityFrameworkCore;

namespace InteractionService.Endpoints;

public static class CommentsEndpoints
{
    private static CommentDto ToDto(this Comment comment) => new(
        comment.Id,
        comment.ParentId,
        comment.AuthorId,
        comment.Content,
        comment.IsDeleted,
        comment.CreatedAt);

    public static RouteGroupBuilder MapCommentsEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/blogs/{blogId}/comments", async (InteractionsDbContext db, ClaimsPrincipal user, string blogId, CancellationToken ct) =>
        {
            var comments = await db.Comments
                .AsNoTracking()
                .Where(c => c.BlogId == blogId)
                .OrderBy(c => c.CreatedAt)
                .ToListAsync(ct);


            var dtos = comments.Select(c => c.ToDto());
            return Results.Ok(dtos);
        })
        .AllowAnonymous();

        group.MapPost("/blogs/{blogId}/comments", async (InteractionsDbContext db, ClaimsPrincipal user, string blogId, CreateCommentDto dto, CancellationToken ct) =>
        {
            await db.EnsureBlogExists(blogId, ct);
            if (dto.ParentId is Guid parentId)
            {
                var parentExists = await db.Comments
                    .AsNoTracking()
                    .AnyAsync(c => c.Id == parentId && c.BlogId == blogId, ct);

                if (!parentExists)
                    throw new ApiException("Parent comment does not exist.", HttpStatusCode.NotFound);
            }

            if (string.IsNullOrWhiteSpace(dto.Content))
                throw new ApiException("No content provided.", HttpStatusCode.BadRequest);

            if (dto.Content.Length > 500)
                throw new ApiException("Content should not exceed 500 symbols.", HttpStatusCode.BadRequest);
            
            var comment = new Comment 
            {
                AuthorId = user.GetUserId(),
                BlogId = blogId,
                Content = dto.Content,
                CreatedAt = DateTime.UtcNow,
                IsDeleted = false,
                ParentId = dto.ParentId
            };
            db.Comments.Add(comment);

            await db.SaveChangesAsync(ct);

            return Results.Created($"/api/blogs/{blogId}/comments", comment.ToDto());
        });

        group.MapDelete("/comments/{commentId}", async (InteractionsDbContext db, ClaimsPrincipal user, Guid commentId, CancellationToken ct) =>
        {
            var userId = user.GetUserId();
            var comment = await db.Comments
                .SingleOrDefaultAsync(c => c.Id == commentId, ct) 
                ?? throw new ApiException("Comment not found.", HttpStatusCode.NotFound);
            
            if (userId != comment.AuthorId)
            {
                throw new ApiException("You can only delete your own comments.", HttpStatusCode.Forbidden);
            }

            if (!comment.IsDeleted)
            {
                comment.IsDeleted = true;
                comment.DeletedAt = DateTime.UtcNow;
                comment.Content = null;
                await db.SaveChangesAsync(ct);
            }

            return Results.NoContent();
        });

        return group;
    }
}
