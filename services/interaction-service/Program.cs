using InteractionService.Data;
using InteractionService.Endpoints;
using InteractionService.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddOptions<ApiOptions>()
    .BindConfiguration(ApiOptions.SectionName)
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services.AddDbContext<InteractionsDbContext>((sp, options) =>
{
    var apiOptions = sp.GetRequiredService<IOptions<ApiOptions>>().Value;
    options.UseNpgsql(apiOptions.PostgresConnectionString);
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<InteractionsDbContext>();
    await db.Database.MigrateAsync();
}

app.MapGroup("/api/{blogId}/reactions").MapReactionsEndpoints();

app.Run();
