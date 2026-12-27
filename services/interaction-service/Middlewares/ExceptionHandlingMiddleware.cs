namespace InteractionService.Middlewares;

using System.Net;
using System.Text.Encodings.Web;
using System.Text.Json;
using InteractionService.Exceptions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;

public class ExceptionHandlingMiddleware(
    RequestDelegate next,
    ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        logger.LogError(exception, "An exception has occurred: {Exception}", exception);

        var response = context.Response;
        response.ContentType = "application/json";

        var statusCode = HttpStatusCode.InternalServerError;
        var message = "Internal Server Error. Please try again later.";

        if (exception is ApiException apiEx)
        {
            statusCode = apiEx.StatusCode ?? HttpStatusCode.BadRequest;
            message = apiEx.Message;
        }

        response.StatusCode = (int)statusCode;

        var options = new JsonSerializerOptions
        {
            Encoder = JavaScriptEncoder.Default,
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true,
        };

        var result = JsonSerializer.Serialize(
            new
        {
            error = message,
        },
            options);

        await response.WriteAsync(result);
    }
}