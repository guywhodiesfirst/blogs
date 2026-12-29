using System.ComponentModel.DataAnnotations;

namespace InteractionService.Data.Models;

public class Comment
{
    public Guid Id { get; set; }

    [MaxLength(500)]
    public string? Content { get; set; }

    public DateTime CreatedAt { get; set; }

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public Guid AuthorId { get; set; }

    public string BlogId { get; set; } = null!;

    public Guid? ParentId { get; set; }
}
