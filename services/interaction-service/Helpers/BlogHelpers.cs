using System.Net;
using InteractionService.Data;
using InteractionService.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace InteractionService.Helpers;

public static class BlogHelpers
{
    public static async Task EnsureBlogExists(this InteractionsDbContext db, string blogId, CancellationToken ct)
    {
        var exists = await db.KnownBlogs.
            AnyAsync(b => b.BlogId == blogId && !b.IsDeleted, ct);
        
        if (!exists)
        {
            throw new ApiException("Blog not found.", HttpStatusCode.NotFound);
        }
    }
}
