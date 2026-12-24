using System.ComponentModel.DataAnnotations;

namespace InteractionService.Data.Models;

public class Reaction
{
    public Guid UserId { get; set; }
    
    [MaxLength(24)]
    public string PostId { get; set; } = null!;
}
