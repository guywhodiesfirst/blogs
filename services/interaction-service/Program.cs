using System.Net;
using InteractionService.Data;
using InteractionService.Endpoints;
using InteractionService.Exceptions;
using InteractionService.Middlewares;
using InteractionService.Options;
using InteractionService.Workers;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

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

builder.Services.AddHostedService<BlogEventsConsumer>();

builder.Services.AddAuthentication("Bearer")
    .AddJwtBearer("Bearer", options =>
    {
        var apiOptions = builder.Configuration.GetSection(ApiOptions.SectionName).Get<ApiOptions>();
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateIssuer = false,
            ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
            IssuerSigningKey = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(apiOptions!.JwtSecret))
        };
        options.Events = new JwtBearerEvents
        {
            OnChallenge = context =>
            {
                context.Response.Headers.WWWAuthenticate = "Bearer";
                var message = context.AuthenticateFailure is SecurityTokenExpiredException
                    ? "Token expired."
                    : "Authentication required.";
                throw new ApiException(message, HttpStatusCode.Unauthorized);
            },
            OnForbidden = _ =>
                throw new ApiException("Access denied.", HttpStatusCode.Forbidden)
        };
    });

builder.Services.AddAuthorizationBuilder()
    .AddPolicy("User", p => p
    .RequireAuthenticatedUser()
    .RequireClaim("type", "access")
    .RequireAssertion(c => Guid.TryParse(c.User.FindFirst("sub")?.Value, out _)));

var app = builder.Build();

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseAuthentication();
app.UseAuthorization();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<InteractionsDbContext>();
    await db.Database.MigrateAsync();
}

app.MapGroup("/api/blogs/{blogId}/reactions")
    .MapReactionsEndpoints()
    .RequireAuthorization("User");

app.MapGroup("/api/blogs/{blogId}/bookmarks")
    .MapBookmarksEndpoints()
    .RequireAuthorization("User");

app.MapGroup("/api")
    .MapCommentsEndpoints()
    .RequireAuthorization("User");

app.Run();
