/**
 * Dashboard — front office operations brief.
 *
 * Metric cards (Total Rooms, Occupied, Available, Today's Revenue) sit above
 * a room matrix grid organized by floor. Available rooms use the emerald
 * accent; occupied rooms use a muted monochrome surface. Data comes from the
 * centralized api.ts services (dashboardApi.getStats + roomsApi.getAll),
 * which return mock data in mock mode.
 */

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { bookingsApi, dashboardApi, roomsApi } from "@/services/api";
import {
  type DashboardStats,
  ROOM_CATEGORY_LABELS,
  ROOM_STATUS_LABELS,
  type Room,
  type RoomStatus,
} from "@/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BedDouble,
  IndianRupee,
  DoorClosed,
  DoorOpen,
  Hotel,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

// ---------------------------------------------------------------------------
// Metric card config
// ---------------------------------------------------------------------------

interface MetricConfig {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Render the value from the loaded stats. */
  value: (s: DashboardStats) => string;
  /** Render an optional sub-label. */
  sub: (s: DashboardStats) => string;
  /** Whether to use the emerald accent treatment (positive metrics). */
  accent?: boolean;
  /** Marker id suffix. */
  marker: string;
}

const METRICS: MetricConfig[] = [
  {
    key: "total",
    label: "Total Rooms",
    icon: Hotel,
    value: (s) => String(s.totalRooms),
    sub: () =>
      `${ROOM_CATEGORY_LABELS.standard} · ${ROOM_CATEGORY_LABELS.suite}`,
    marker: "dashboard.metric.total_rooms",
  },
  {
    key: "occupied",
    label: "Occupied",
    icon: DoorClosed,
    value: (s) => String(s.occupiedRooms),
    sub: (s) => `${s.occupancyRate}% occupancy`,
    marker: "dashboard.metric.occupied",
  },
  {
    key: "available",
    label: "Available",
    icon: DoorOpen,
    value: (s) => String(s.freeRooms),
    sub: (s) => `of ${s.totalRooms} total`,
    accent: true,
    marker: "dashboard.metric.available",
  },
  {
    key: "revenue",
    label: "Today's Revenue",
    icon: IndianRupee,
    value: (s) =>
      s.todayRevenue.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }),
    sub: (s) =>
      `${s.pendingCharges > 0 ? "Charges posting" : "No pending charges"}`,
    accent: true,
    marker: "dashboard.metric.revenue",
  },
];

// ---------------------------------------------------------------------------
// Room matrix helpers
// ---------------------------------------------------------------------------

interface FloorGroup {
  floor: number;
  rooms: Room[];
}

function groupByFloor(rooms: Room[]): FloorGroup[] {
  const map = new Map<number, Room[]>();
  for (const room of rooms) {
    const list = map.get(room.floor) ?? [];
    list.push(room);
    map.set(room.floor, list);
  }
  return Array.from(map.entries())
    .map(([floor, list]) => ({
      floor,
      rooms: list.sort((a, b) => a.number.localeCompare(b.number)),
    }))
    .sort((a, b) => a.floor - b.floor);
}

/** Tailwind classes per room status for the matrix tile. */
const ROOM_TILE: Record<RoomStatus, string> = {
  free: "bg-green-50 text-green-900 border border-green-200 dark:bg-green-950/30 dark:text-green-100 dark:border-green-800",
  occupied: "bg-red-50 text-red-900 border border-red-200 dark:bg-red-950/30 dark:text-red-100 dark:border-red-800",
};

const ROOM_DOT: Record<RoomStatus, string> = {
  free: "bg-emerald",
  occupied: "bg-red-500",
};

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function DashboardPage() {
  const [selectedOccupiedRoom, setSelectedOccupiedRoom] = useState<Room | null>(null);
  const [extendedCheckout, setExtendedCheckout] = useState("");
  const [actionPending, setActionPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const queryClient = useQueryClient();
  const statsQuery = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => dashboardApi.getStats(),
  });
  const roomsQuery = useQuery({
    queryKey: ["rooms", "all"],
    queryFn: () => roomsApi.getAll(),
  });

  const floors = useMemo(
    () => (roomsQuery.data ? groupByFloor(roomsQuery.data) : []),
    [roomsQuery.data],
  );

  const stats = statsQuery.data;
  const loading = statsQuery.isLoading || roomsQuery.isLoading;

  async function refreshRoomState() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["rooms", "all"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard", "stats"] }),
      queryClient.invalidateQueries({ queryKey: ["bookings", "active"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard", "folios"] }),
    ]);
  }

  async function handleCheckout() {
    if (!selectedOccupiedRoom) return;
    setActionPending(true);
    setActionError("");
    try {
      console.log("Checking out room", selectedOccupiedRoom.id);
      await bookingsApi.checkout(selectedOccupiedRoom.id);
      await refreshRoomState();
      setSelectedOccupiedRoom(null);
    } catch (error) {
      console.error("Room checkout failed", error);
      setActionError(error instanceof Error ? error.message : "Checkout failed. Please try again.");
    } finally {
      setActionPending(false);
    }
  }

  async function handleExtendStay() {
    if (!selectedOccupiedRoom || !extendedCheckout) return;
    setActionPending(true);
    setActionError("");
    try {
      console.log("Extending stay", selectedOccupiedRoom.id, extendedCheckout);
      await bookingsApi.extendStay(selectedOccupiedRoom.id, extendedCheckout);
      await refreshRoomState();
      setSelectedOccupiedRoom(null);
      setExtendedCheckout("");
    } catch (error) {
      console.error("Extend stay failed", error);
      setActionError(error instanceof Error ? error.message : "Could not extend this stay.");
    } finally {
      setActionPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* === Heading === */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-2"
      >
        <span className="eyebrow text-accent/80">Front Office</span>
        <h1 className="font-display text-2xl font-semibold tracking-wide text-foreground sm:text-3xl">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Today's operations brief — occupancy, arrivals, departures, and
          revenue.
        </p>
      </motion.div>

      {/* === Metric cards === */}
      <section
        aria-label="Key metrics"
        className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {loading
          ? renderMetricSkeletons()
          : stats
            ? METRICS.map((m, i) => (
                <MetricCard key={m.key} config={m} stats={stats} index={i} />
              ))
            : null}
      </section>

      {/* === Arrivals / departures strip === */}
      {stats && !loading && (
        <motion.section
          aria-label="Today's movement"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <MovementCard
            icon={ArrowDownToLine}
            label="Arrivals Today"
            value={stats.todayArrivals}
            marker="dashboard.movement.arrivals"
          />
          <MovementCard
            icon={ArrowUpFromLine}
            label="Departures Today"
            value={stats.todayDepartures}
            marker="dashboard.movement.departures"
          />
        </motion.section>
      )}

      {/* === Room matrix === */}
      <section
        aria-label="Room matrix"
        className="mt-8"
        data-ocid="dashboard.room_matrix.section"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="eyebrow text-accent/80">Room Matrix</span>
            <h2 className="mt-1 font-display text-lg font-semibold tracking-wide text-foreground">
              Live availability by floor
            </h2>
          </div>
          <Legend />
        </div>

        {loading ? (
          <div className="mt-4">{renderMatrixSkeleton()}</div>
        ) : floors.length === 0 ? (
          <div className="mt-4" data-ocid="dashboard.room_matrix.empty_state">
            <Card className="border-0 bg-card">
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                <BedDouble className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  No rooms available to display.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {floors.map((floor, fi) => (
              <FloorRow key={floor.floor} floor={floor} index={fi} onOccupiedClick={setSelectedOccupiedRoom} />
            ))}
          </div>
        )}
      </section>
      <Dialog open={selectedOccupiedRoom !== null} onOpenChange={(open) => { if (!open) { setSelectedOccupiedRoom(null); setActionError(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Room {selectedOccupiedRoom?.number}</DialogTitle>
            <DialogDescription>This room is currently occupied. Choose the front-office action to continue.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="extended-checkout" className="text-sm font-medium text-foreground">New checkout date</label>
            <Input id="extended-checkout" type="date" value={extendedCheckout} onChange={(event) => setExtendedCheckout(event.target.value)} />
          </div>
          {actionError && <p role="alert" className="text-sm text-destructive">{actionError}</p>}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={handleExtendStay} disabled={actionPending || !extendedCheckout}>Extend Stay</Button>
            <Button onClick={handleCheckout} disabled={actionPending}>Checkout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function MetricCard({
  config,
  stats,
  index,
}: {
  config: MetricConfig;
  stats: DashboardStats;
  index: number;
}) {
  const Icon = config.icon;
  const value = config.value(stats);
  const sub = config.sub(stats);
  const accent = config.accent;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
    >
      <Card
        data-ocid={config.marker}
        className="group border border-gray-200 bg-card shadow-md transition-all hover:shadow-lg dark:border-border"
      >
        <CardContent className="flex flex-col gap-3 py-5">
          <div className="flex items-center justify-between">
            <span className="eyebrow">{config.label}</span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-smooth ${
                accent
                  ? "surface-emerald-soft"
                  : "bg-muted text-muted-foreground"
              } group-hover:scale-105`}
            >
              <Icon className="h-4 w-4" />
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span
              className={`font-display text-3xl font-semibold tracking-tight ${
                accent ? "text-emerald" : "text-foreground"
              }`}
            >
              {value}
            </span>
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
              {sub}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MovementCard({
  icon: Icon,
  label,
  value,
  marker,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  marker: string;
}) {
  return (
    <Card
      data-ocid={marker}
      className="border border-gray-200 bg-card shadow-md transition-all hover:shadow-lg dark:border-border"
    >
      <CardContent className="flex items-center gap-4 py-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="h-5 w-5" />
        </span>
        <div className="flex flex-col">
          <span className="eyebrow">{label}</span>
          <span className="font-display text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function Legend() {
  return (
    <div className="flex items-center gap-4">
      <LegendItem dotClass="bg-emerald" label="Available" />
      <LegendItem dotClass="bg-muted-foreground/40" label="Occupied" />
    </div>
  );
}

function LegendItem({ dotClass, label }: { dotClass: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      <span className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </span>
    </span>
  );
}

function FloorRow({ floor, index, onOccupiedClick }: { floor: FloorGroup; index: number; onOccupiedClick: (room: Room) => void }) {
  const free = floor.rooms.filter((r) => r.status === "free").length;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="border border-gray-200 bg-card shadow-md transition-all hover:shadow-lg dark:border-border">
        <CardContent className="flex flex-col gap-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="eyebrow">Floor</span>
              <span className="font-display text-xl font-semibold tracking-tight text-foreground">
                {floor.floor}
              </span>
            </div>
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
              {free} / {floor.rooms.length} free
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {floor.rooms.map((room, ri) => (
              <RoomTile
                key={room.id}
                room={room}
                onOccupiedClick={onOccupiedClick}
                marker={`dashboard.room_matrix.floor_${floor.floor}.item.${ri + 1}`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function RoomTile({ room, marker, onOccupiedClick }: { room: Room; marker: string; onOccupiedClick: (room: Room) => void }) {
  const status = room.status;
  return (
    <button
      type="button"
      onClick={() => room.status === "occupied" && onOccupiedClick(room)}
      disabled={room.status !== "occupied"}
      data-ocid={marker}
      title={`${room.number} · ${ROOM_STATUS_LABELS[status]} · ${ROOM_CATEGORY_LABELS[room.category]}`}
      className={`flex flex-col gap-1 rounded-md px-3 py-2.5 shadow-md transition-all hover:scale-[1.02] hover:shadow-lg ${ROOM_TILE[status]}`}
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-sm font-semibold tracking-tight">
          {room.number}
        </span>
        <span className={`h-1.5 w-1.5 rounded-full ${ROOM_DOT[status]}`} />
      </div>
      <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] opacity-70">
        {ROOM_CATEGORY_LABELS[room.category]}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Skeletons
// ---------------------------------------------------------------------------

const METRIC_SKELETON_KEYS = ["ms-1", "ms-2", "ms-3", "ms-4"];
const FLOOR_SKELETON_KEYS = ["fs-1", "fs-2", "fs-3"];
const TILE_SKELETON_KEYS = ["ts-1", "ts-2", "ts-3", "ts-4", "ts-5", "ts-6"];

function renderMetricSkeletons() {
  return METRIC_SKELETON_KEYS.map((key) => (
    <Card key={key} className="border-0 bg-card">
      <CardContent className="flex flex-col gap-3 py-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
        <div className="flex flex-col gap-1">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </CardContent>
    </Card>
  ));
}

function renderMatrixSkeleton() {
  return FLOOR_SKELETON_KEYS.map((fkey) => (
    <Card key={fkey} className="border-0 bg-card">
      <CardContent className="flex flex-col gap-4 py-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-3 w-16" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {TILE_SKELETON_KEYS.map((tkey) => (
            <Skeleton
              key={`${fkey}-${tkey}`}
              className="h-14 w-full rounded-md"
            />
          ))}
        </div>
      </CardContent>
    </Card>
  ));
}
