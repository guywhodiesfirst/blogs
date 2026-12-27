import amqp, { type ConfirmChannel } from "amqplib";
import { Blog } from "../models/BlogModel.ts";

const EXCHANGE = "blog-events";
const QUEUE = "interaction-service.blog-events";
let channel: ConfirmChannel | null = null;

async function getChannel() {
    if (channel) return channel;

    const connection = await amqp.connect(process.env.RABBITMQ_URL!);
    connection.on("error", console.error);
    const ch = await connection.createConfirmChannel();
    ch.on("error", console.error);
    ch.on("close", () => {
        channel = null;
        connection.close().catch(() => {});
    });

    await ch.assertExchange(EXCHANGE, "topic", { durable: true });
    await ch.assertQueue(QUEUE, { durable: true });
    await ch.bindQueue(QUEUE, EXCHANGE, "blog.*");

    return (channel = ch);
}

async function publishPending() {
    const blogs = await Blog.find({ pendingEvent: { $ne: null } }).limit(100);
    if (blogs.length === 0) return;

    const ch = await getChannel();
    for (const blog of blogs) {
        const event = blog.pendingEvent!;
        const body = Buffer.from(JSON.stringify({ blogId: blog._id.toString() }));

        ch.publish(EXCHANGE, event, body, { persistent: true });
        await ch.waitForConfirms();

        await Blog.updateOne(
            { _id: blog._id, pendingEvent: event },
            { pendingEvent: null },
            { timestamps: false }
        );
    }
}

export async function startOutboxRelay() {
    await Blog.updateMany(
        { pendingEvent: { $exists: false } },
        { pendingEvent: "blog.published" },
        { timestamps: false }
    );

    const tick = async () => {
        try {
            await publishPending();
        } catch (err) {
            console.error("Outbox relay failed", err);
        }
        setTimeout(tick, 2000);
    };
    void tick();
}
