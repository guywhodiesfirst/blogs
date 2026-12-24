namespace InteractionService.Options;

public class ApiOptions
{
    public const string SectionName = "ApiOptions";

    public required string PostgresConnectionString { get; set; }
}
