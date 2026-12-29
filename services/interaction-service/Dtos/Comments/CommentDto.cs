using System.ComponentModel.DataAnnotations;

namespace InteractionService.Dtos.Comments;
public sealed record CommentDto(
    Guid Id,
    Guid? ParentId,
    Guid AuthorId,
    string? Content,
    bool IsDeleted,
    DateTime CreatedAt);