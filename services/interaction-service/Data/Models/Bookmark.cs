using System.ComponentModel.DataAnnotations;

namespace InteractionService.Data.Models;

public class Bookmark
{
    public Guid UserId { get; set; }

    [MaxLength(24)]
    public string BlogId { get; set; } = null!;
}
