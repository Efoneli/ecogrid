import json
import time
import threading
import uuid

import numpy as np
import pandas as pd
import paho.mqtt.client as mqtt

from config import (
    MQTT_HOST,
    MQTT_PORT,
    MQTT_TOPIC_PREFIX,
    RANDOM_SEED,
    TIMEZONE,
    SAMPLING_INTERVAL_MINUTES,
)

from devices import generate_devices

from energy_model import (
    generate_environment,
    generate_reading,
)

PUBLISH_INTERVAL_SECONDS = 5

connected_event = threading.Event()


def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code == 0:
        print("[MQTT] Connected successfully")
        connected_event.set()
    else:
        print(f"[MQTT] Connection failed: {reason_code}")


def on_disconnect(
    client,
    userdata,
    disconnect_flags,
    reason_code,
    properties,
):
    connected_event.clear()
    print(f"[MQTT] Disconnected: {reason_code}")


def publish_telemetry():

    rng = np.random.default_rng(RANDOM_SEED)
    devices = generate_devices()

    client_id = f"ecogrid-simulator-{uuid.uuid4().hex[:8]}"

    client = mqtt.Client(
        mqtt.CallbackAPIVersion.VERSION2,
        client_id=client_id,
        protocol=mqtt.MQTTv311,
    )

    client.on_connect = on_connect
    client.on_disconnect = on_disconnect

    client.reconnect_delay_set(
        min_delay=1,
        max_delay=10,
    )

    print("=" * 50)
    print("EcoGrid MQTT Publisher")
    print(f"Broker: {MQTT_HOST}:{MQTT_PORT}")
    print(f"Client ID: {client_id}")
    print(f"Topic prefix: {MQTT_TOPIC_PREFIX}")
    print(f"Virtual devices: {len(devices)}")
    print("=" * 50)

    client.connect(
        MQTT_HOST,
        MQTT_PORT,
        keepalive=60,
    )

    client.loop_start()

    try:

        if not connected_event.wait(timeout=10):
            raise RuntimeError(
                "MQTT connection was not acknowledged"
            )

        timestamp = pd.Timestamp.now(
            tz=TIMEZONE
        ).floor("15min")

        grid_available = True

        print("EcoGrid live simulation started")
        print("Press Ctrl+C to stop")

        while True:

            if not connected_event.wait(timeout=10):
                print("[MQTT] Waiting for connection...")
                continue

            environment = generate_environment(
                timestamp,
                rng,
            )

            if grid_available:
                if rng.random() < 0.035:
                    grid_available = False
            else:
                if rng.random() < 0.15:
                    grid_available = True

            published_count = 0
            failed_count = 0
            total_consumption = 0

            for device in devices:

                reading = generate_reading(
                    device=device,
                    timestamp=timestamp,
                    environment=environment,
                    grid_available=grid_available,
                    rng=rng,
                )

                topic = (
                    f"{MQTT_TOPIC_PREFIX}/"
                    f"{device['device_id']}/telemetry"
                )

                payload = json.dumps(reading)

                try:

                    result = client.publish(
                        topic,
                        payload,
                        qos=1,
                        retain=False,
                    )

                    if result.rc != mqtt.MQTT_ERR_SUCCESS:
                        raise RuntimeError(
                            f"Publish error code: {result.rc}"
                        )

                    result.wait_for_publish(timeout=5)

                    if not result.is_published():
                        raise RuntimeError(
                            "Publication was not acknowledged"
                        )

                    published_count += 1

                    total_consumption += reading[
                        "consumption_kwh"
                    ]

                    if published_count == 1:
                        print(f"[MQTT] Topic: {topic}")
                        print(f"[MQTT] Message ID: {result.mid}")
                        print(f"[MQTT] Payload: {payload}")

                except Exception as error:

                    failed_count += 1

                    print(
                        f"[ERROR] {device['device_id']}: "
                        f"{error}"
                    )

            print(
                f"[{timestamp.isoformat()}] "
                f"Published: {published_count}/{len(devices)} | "
                f"Failed: {failed_count} | "
                f"Consumption: {total_consumption:.2f} kWh | "
                f"Grid: {'ON' if grid_available else 'OFF'}"
            )

            timestamp += pd.Timedelta(
                minutes=SAMPLING_INTERVAL_MINUTES
            )

            time.sleep(PUBLISH_INTERVAL_SECONDS)

    except KeyboardInterrupt:

        print("\nSimulation stopped")

    finally:

        client.disconnect()
        client.loop_stop()


if __name__ == "__main__":
    publish_telemetry()
