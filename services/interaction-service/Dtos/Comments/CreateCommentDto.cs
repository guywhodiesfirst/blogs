using System.ComponentModel.DataAnnotations;

namespace InteractionService.Dtos.Comments;

public class CreateCommentDto
{
    [MaxLength(500)]
    public string Content { get; set; } = null!;

    public Guid? ParentId { get; set; }
}
