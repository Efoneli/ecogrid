# EcoGrid — Smart Energy Intelligence

An IoT-enabled smart community energy management research
prototype integrating smart meter simulation, MQTT communication,
energy analytics, machine learning and sustainability analysis.

## Project Overview

EcoGrid explores how connected devices and data-driven
computing can support sustainable urban energy infrastructure.

The project models a hypothetical community in Abuja, Nigeria,
comprising households, schools and businesses.

## Core Features

- Virtual smart meter simulation
- MQTT-based telemetry communication
- Smart meter and device monitoring
- Historical energy consumption analytics
- Renewable energy utilization monitoring
- 15-minute and 24-hour demand forecasting
- Contextual anomaly detection
- Solar expansion scenario analysis
- Experimental model benchmarking

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS |
| Backend | NestJS, REST API |
| Database | PostgreSQL, Drizzle ORM |
| IoT communication | MQTT, Mosquitto |
| Simulation | Python, NumPy, Pandas |
| Machine learning | Scikit-learn |
| Visualization | Recharts, Matplotlib |

## System Architecture

```mermaid
flowchart TD
    A[Virtual Smart Meters] --> B[MQTT Broker]
    B --> C[NestJS Telemetry Service]
    C --> D[PostgreSQL]
    E[Historical Simulator] --> F[Synthetic Dataset]
    F --> D
    F --> G[Python ML Engine]
    G --> H[Forecasting and Anomaly Results]
    H --> D
    D --> I[NestJS REST API]
    I --> J[Next.js Dashboard]
    I --> K[Sustainability Analysis]
    K --> J
```

## Dataset

- Virtual smart meters: 24
- Households: 15
- Schools: 4
- Businesses: 5
- Simulation duration: 90 days
- Sampling interval: 15 minutes
- Total historical readings: 207,360
- Time zone: Africa/Lagos
- Data source: Synthetic simulation

## Experimental Results

### Short-term Demand Forecasting

| Model | Test MAE (kW) | Test RMSE (kW) |
|---|---:|---:|
| Persistence | 1.9979 | 2.6224 |
| Linear Regression | 1.2032 | 1.7735 |
| Random Forest | 0.9949 | 1.5128 |

### Day-ahead Forecasting

Random Forest achieved an RMSE of 1.4834 kW across
12 non-overlapping 24-hour backtesting windows.

This represents a 24.56% RMSE reduction compared
with the weekly seasonal naive baseline.

### Anomaly Detection

| Model | Precision | Recall | F1 |
|---|---:|---:|---:|
| Z-score | 39.37% | 58.48% | 0.4706 |
| Isolation Forest | 62.50% | 35.09% | 0.4494 |
| Contextual Z-score | 27.13% | 50.29% | 0.3525 |
| Contextual Isolation Forest | 92.78% | 52.63% | 0.6716 |

Contextual feature engineering improved the Isolation
Forest F1-score by 49.44% and reduced false positives
by 80.56% in an exploratory comparison.

### Sustainability Scenario

Doubling existing solar capacity over the 90-day
synthetic historical period produced:

- Estimated operational emissions avoided: 3,936.08 kgCO2e
- Generator energy avoided: 1,212.49 kWh
- Renewable energy share: 20.13%
- Energy reliability: 98.38%
- Unmet demand recovered: 133.98 kWh

These figures represent hypothetical scenario results
using illustrative emission factors.

## Running Locally

### Prerequisites

- Node.js and npm
- Python
- PostgreSQL
- Mosquitto MQTT broker

### Backend

Configure the PostgreSQL connection using DATABASE_URL
in the backend environment file.

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run db:import-forecasting
npm run db:import-anomalies
npm run start:dev
```

Dataset and machine learning output files must be
available before running the import scripts.

The API runs on port 4000.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Set NEXT_PUBLIC_API_URL in frontend/.env.local to:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

The application runs on port 3000.

### MQTT Broker

From the project root:

```bash
mosquitto -c infrastructure/mosquitto/mosquitto.conf -v
```

### Live Simulator

After installing the Python dependencies and activating
the virtual environment:

```bash
cd iot-simulator
python -u publisher.py
```

The live publisher is optional for historical analytics.

## Research Limitations

- Measurements are synthetic, not real utility data.
- Strong simulated seasonality influences forecasting results.
- The contextual anomaly experiment reused an inspected test period.
- The selected anomaly model does not detect all injected anomalies.
- Sustainability estimates use illustrative emission factors.
- Real-world validation and physical IoT deployment remain
  directions for future research.

## Author

**Abba Efoneli Sarah**

Telecommunications Engineering | Software Engineering |
IoT and Applied Machine Learning