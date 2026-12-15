import numpy as np

from config import BUILDING_CONFIG, RANDOM_SEED


def generate_devices():
    rng = np.random.default_rng(RANDOM_SEED)
    devices = []

    prefixes = {
        "household": "HH",
        "school": "SC",
        "business": "BS",
    }

    for building_type, config in BUILDING_CONFIG.items():
        for index in range(1, config["count"] + 1):

            device_id = (
                f"ECO-{prefixes[building_type]}-{index:03d}"
            )

            has_solar = bool(rng.random() < 0.65)

            devices.append({
                "device_id": device_id,
                "building_id": (
                    f"BLD-{prefixes[building_type]}-{index:03d}"
                ),
                "building_name": (
                    f"{building_type.title()} {index}"
                ),
                "building_type": building_type,
                "base_load_kw": config["base_load_kw"],
                "peak_load_kw": config["peak_load_kw"],
                "has_solar": has_solar,
                "solar_capacity_kw": (
                    config["solar_capacity_kw"]
                    if has_solar else 0
                ),
                "has_generator": bool(rng.random() < 0.80),
                "load_multiplier": round(
                    float(rng.uniform(0.8, 1.2)), 3
                ),
            })

    return devices


if __name__ == "__main__":
    devices = generate_devices()

    print(f"Total devices: {len(devices)}")

    for device in devices:
        print(device)
