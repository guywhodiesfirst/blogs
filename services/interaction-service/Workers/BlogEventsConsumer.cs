using System.Text.Json;
using InteractionService.Data;
using InteractionService.Data.Models;
using InteractionService.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

namespace InteractionService.Workers;

public class BlogEventsConsumer(
    IServiceScopeFactory scopes,
    IOptions<ApiOptions> options,
    ILogger<BlogEventsConsumer> logger) : BackgroundService
{
    private const string Exchange = "blog-events";
    private const string Queue = "interaction-service.blog-events";

    private record BlogEvent(string BlogId);

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                await ConsumeAsync(ct);
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                logger.LogError(ex, "RabbitMQ consumer failed, retrying");
                await Task.Delay(TimeSpan.FromSeconds(5), ct);
            }
        }
    }

    private async Task ConsumeAsync(CancellationToken ct)
    {
        var factory = new ConnectionFactory { Uri = new Uri(options.Value.RabbitMqConnectionString) };
        await using var connection = await factory.CreateConnectionAsync(ct);
        await using var channel = await connection.CreateChannelAsync(cancellationToken: ct);

        await channel.ExchangeDeclareAsync(Exchange, ExchangeType.Topic, durable: true, cancellationToken: ct);
        await channel.QueueDeclareAsync(Queue, durable: true, exclusive: false, autoDelete: false, cancellationToken: ct);
        await channel.QueueBindAsync(Queue, Exchange, "blog.*", cancellationToken: ct);
        await channel.BasicQosAsync(0, 1, false, ct);

        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += async (_, ea) =>
        {
            try
            {
                var message = JsonSerializer.Deserialize<BlogEvent>(ea.Body.Span, JsonSerializerOptions.Web);

                if (string.IsNullOrEmpty(message?.BlogId) ||
                    ea.RoutingKey is not ("blog.published" or "blog.deleted"))
                {
                    logger.LogWarning("Dropping invalid message {RoutingKey}", ea.RoutingKey);
                }
                else
                {
                    await HandleAsync(message.BlogId, ea.RoutingKey == "blog.deleted", ct);
                }

                await channel.BasicAckAsync(ea.DeliveryTag, false, ct);
            }
            catch (JsonException ex)
            {
                logger.LogWarning(ex, "Dropping malformed message");
                await channel.BasicAckAsync(ea.DeliveryTag, false, ct);
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                logger.LogError(ex, "Failed to handle message, requeueing");
                await Task.Delay(TimeSpan.FromSeconds(5), ct);
                await channel.BasicNackAsync(ea.DeliveryTag, false, requeue: true, ct);
            }
        };

        await channel.BasicConsumeAsync(Queue, autoAck: false, consumer, ct);
        await Task.Delay(Timeout.Infinite, ct);
    }

    private async Task HandleAsync(string blogId, bool deleted, CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<InteractionsDbContext>();

        var blog = await db.KnownBlogs.FindAsync([blogId], ct);
        if (blog is null)
        {
            blog = new KnownBlog { BlogId = blogId };
            db.KnownBlogs.Add(blog);
        }

        if (deleted) blog.IsDeleted = true;
        await db.SaveChangesAsync(ct);

        if (deleted)
            await db.Reactions.Where(r => r.BlogId == blogId).ExecuteDeleteAsync(ct);
    }
}