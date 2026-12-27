using System.Net;

namespace InteractionService.Exceptions;

public class ApiException : Exception
{
    public ApiException(string message)
        : base(message)
    {
    }

    public ApiException(string message, Exception inner)
        : base(message, inner)
    {
    }

    public ApiException(string message, Exception inner, HttpStatusCode? statusCode)
        : base(message, inner)
    {
        StatusCode = statusCode;
    }

    public ApiException(string message, HttpStatusCode? statusCode)
        : base(message)
    {
        StatusCode = statusCode;
    }

    public HttpStatusCode? StatusCode { get; }
}