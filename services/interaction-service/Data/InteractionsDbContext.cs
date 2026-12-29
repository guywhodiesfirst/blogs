using InteractionService.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace InteractionService.Data;

public class InteractionsDbContext(DbContextOptions<InteractionsDbContext> options) : DbContext(options)
{
    public DbSet<Reaction> Reactions { get; set; }

    public DbSet<KnownBlog> KnownBlogs { get; set; }

    public DbSet<Bookmark> Bookmarks { get; set; }

    public DbSet<Comment> Comments { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Reaction>()
            .HasKey(r => new { r.UserId, r.BlogId });
        
        modelBuilder.Entity<KnownBlog>()
            .HasKey(kb => kb.BlogId);

        modelBuilder.Entity<Bookmark>()
            .HasKey(b => new { b.UserId, b.BlogId });
    }
}
