CREATE TYPE "public"."building_type" AS ENUM('household', 'school', 'business');--> statement-breakpoint
CREATE TABLE "anomalies" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"reading_id" bigint NOT NULL,
	"anomaly_type" varchar(100) NOT NULL,
	"severity" varchar(20) NOT NULL,
	"description" text,
	"anomaly_score" double precision,
	"detection_method" varchar(100) NOT NULL,
	"detected_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "buildings" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"community_id" varchar(50) NOT NULL,
	"name" varchar(150) NOT NULL,
	"building_type" "building_type" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "communities" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"name" varchar(150) NOT NULL,
	"location" varchar(150) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "devices" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"building_id" varchar(50) NOT NULL,
	"base_load_kw" double precision NOT NULL,
	"peak_load_kw" double precision NOT NULL,
	"has_solar" boolean DEFAULT false NOT NULL,
	"solar_capacity_kw" double precision DEFAULT 0 NOT NULL,
	"has_generator" boolean DEFAULT false NOT NULL,
	"load_multiplier" double precision DEFAULT 1 NOT NULL,
	"last_seen_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "emission_factors" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"source" varchar(50) NOT NULL,
	"kg_co2e_per_kwh" double precision NOT NULL,
	"reference" text,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "energy_forecasts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"forecast_timestamp" timestamp with time zone NOT NULL,
	"model_name" varchar(100) NOT NULL,
	"predicted_demand_kwh" double precision NOT NULL,
	"actual_demand_kwh" double precision,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "energy_readings" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"device_id" varchar(50) NOT NULL,
	"timestamp" timestamp with time zone NOT NULL,
	"voltage_v" double precision NOT NULL,
	"current_a" double precision NOT NULL,
	"power_factor" double precision NOT NULL,
	"active_power_kw" double precision NOT NULL,
	"demand_kw" double precision NOT NULL,
	"demand_kwh" double precision NOT NULL,
	"consumption_kwh" double precision NOT NULL,
	"solar_generation_kwh" double precision NOT NULL,
	"solar_used_kwh" double precision NOT NULL,
	"grid_energy_kwh" double precision NOT NULL,
	"generator_energy_kwh" double precision NOT NULL,
	"unmet_demand_kwh" double precision NOT NULL,
	"temperature_c" double precision NOT NULL,
	"grid_available" boolean NOT NULL,
	"is_anomaly" boolean DEFAULT false NOT NULL,
	"data_source" varchar(30) DEFAULT 'historical_simulation' NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "model_experiments" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"model_name" varchar(100) NOT NULL,
	"mae" double precision NOT NULL,
	"rmse" double precision NOT NULL,
	"r2" double precision,
	"training_time_seconds" double precision,
	"inference_time_seconds" double precision,
	"training_samples" integer,
	"testing_samples" integer,
	"parameters" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "anomalies" ADD CONSTRAINT "anomalies_reading_id_energy_readings_id_fk" FOREIGN KEY ("reading_id") REFERENCES "public"."energy_readings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "buildings" ADD CONSTRAINT "buildings_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "devices" ADD CONSTRAINT "devices_building_id_buildings_id_fk" FOREIGN KEY ("building_id") REFERENCES "public"."buildings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "energy_readings" ADD CONSTRAINT "energy_readings_device_id_devices_id_fk" FOREIGN KEY ("device_id") REFERENCES "public"."devices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "unique_device_timestamp" ON "energy_readings" USING btree ("device_id","timestamp");--> statement-breakpoint
CREATE INDEX "readings_timestamp_idx" ON "energy_readings" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "readings_device_idx" ON "energy_readings" USING btree ("device_id");