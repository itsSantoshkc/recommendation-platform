import json
import os
import threading
from typing import Any, Callable

import pika


RABBITMQ_URL = os.getenv(
    "RABBITMQ_URL", "amqp://guest:guest@localhost:5672/"
)
QUEUE_RESUME = os.getenv("RABBITMQ_QUEUE_RESUME", "resume.processing")
QUEUE_JOB = os.getenv("RABBITMQ_QUEUE_JOB", "job.processing")


_connection: pika.BlockingConnection | None = None
_channel: pika.adapters.blocking_connection.BlockingChannel | None = None
_lock = threading.Lock()


def get_connection() -> pika.BlockingConnection:
    """Get or create a blocking RabbitMQ connection."""
    global _connection
    with _lock:
        if _connection is None or _connection.is_closed:
            _connection = pika.BlockingConnection(
                pika.URLParameters(RABBITMQ_URL)
            )
        return _connection


def get_channel() -> pika.adapters.blocking_connection.BlockingChannel:
    """Get or create a channel and declare queues."""
    global _channel
    with _lock:
        if _channel is None or _channel.is_closed:
            conn = get_connection()
            _channel = conn.channel()
            _channel.queue_declare(queue=QUEUE_RESUME, durable=True)
            _channel.queue_declare(queue=QUEUE_JOB, durable=True)
        return _channel


def publish_resume_processing(payload: dict[str, Any]) -> None:
    """Publish a resume processing message to the resume queue."""
    channel = get_channel()
    channel.basic_publish(
        exchange="",
        routing_key=QUEUE_RESUME,
        body=json.dumps(payload),
        properties=pika.BasicProperties(delivery_mode=2),
    )


def publish_job_processing(payload: dict[str, Any]) -> None:
    """Publish a job processing message to the job queue."""
    channel = get_channel()
    channel.basic_publish(
        exchange="",
        routing_key=QUEUE_JOB,
        body=json.dumps(payload),
        properties=pika.BasicProperties(delivery_mode=2),
    )


def consume_resume_processing(callback: Callable[[dict], None]) -> None:
    """Consume messages from the resume processing queue."""
    channel = get_channel()
    channel.basic_qos(prefetch_count=1)

    def on_message(ch, method, properties, body):
        try:
            payload = json.loads(body)
            callback(payload)
            ch.basic_ack(delivery_tag=method.delivery_tag)
        except Exception:
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)

    channel.basic_consume(queue=QUEUE_RESUME, on_message_callback=on_message)
    channel.start_consuming()


def consume_job_processing(callback: Callable[[dict], None]) -> None:
    """Consume messages from the job processing queue."""
    channel = get_channel()
    channel.basic_qos(prefetch_count=1)

    def on_message(ch, method, properties, body):
        try:
            payload = json.loads(body)
            callback(payload)
            ch.basic_ack(delivery_tag=method.delivery_tag)
        except Exception:
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)

    channel.basic_consume(queue=QUEUE_JOB, on_message_callback=on_message)
    channel.start_consuming()


def close() -> None:
    """Close the channel and connection."""
    global _channel, _connection
    with _lock:
        if _channel is not None and not _channel.is_closed:
            _channel.close()
        if _connection is not None and not _connection.is_closed:
            _connection.close()
