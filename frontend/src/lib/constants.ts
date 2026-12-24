import {
  LayoutDashboard,
  Activity,
  ChartNoAxesCombined,
  Gauge,
  BrainCircuit,
  TriangleAlert,
  Leaf,
  BookOpen,
  ShieldAlert,
} from "lucide-react";

export const APP_NAME = "EcoGrid";

export const COMMUNITY_NAME =
  "EcoGrid Abuja Demo Community";

export const NAVIGATION_ITEMS = [
  {
    label: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Live Monitoring",
    href: "/live-monitoring",
    icon: Activity,
  },
  {
    label: "Energy Analytics",
    href: "/energy-analytics",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Smart Meters",
    href: "/devices",
    icon: Gauge,
  },
  {
    label: "Forecasting",
    href: "/forecasting",
    icon: BrainCircuit,
  },
  {
    label: "Anomaly Detection",
    href: "/anomalies",
    icon: TriangleAlert,
  },
  {
    label: "Sustainability",
    href: "/sustainability",
    icon: Leaf,
  },
  {
    label: "Research",
    href: "/research",
    icon: BookOpen,
  },
  {
  label: "Anomaly Detection",
  href: "/anomalies",
  icon: ShieldAlert,
},
];

export const ENERGY_COLORS = {
  grid: "#2563EB",
  solar: "#10B981",
  generator: "#F59E0B",
  demand: "#059669",
  consumption: "#2563EB",
  anomaly: "#EF4444",
};

export const PERIOD_OPTIONS = [
  { label: "Last 24 hours", value: "24h" },
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
] as const;