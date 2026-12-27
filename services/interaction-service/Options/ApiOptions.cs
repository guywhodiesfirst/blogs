namespace InteractionService.Options;

public class ApiOptions
{
    public const string SectionName = "ApiOptions";

    public required string PostgresConnectionString { get; set; }

    public required string JwtSecret { get; set; }

    public required string RabbitMqConnectionString { get; set; }
}
