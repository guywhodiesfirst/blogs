using System.ComponentModel.DataAnnotations;

namespace InteractionService.Data.Models;

public class KnownBlog
{
    public required string BlogId { get; set; }
    
    public bool IsDeleted { get; set; }
}