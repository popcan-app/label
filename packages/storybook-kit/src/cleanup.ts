const GB = 1024 ** 3
const MB = 1024 ** 2

export const sampleCleanupItems = [
  {
    id: "snapshots",
    label: "Old snapshots",
    description: "12 snapshots older than 30 days",
    bytes: 21.6 * GB,
    kind: "snapshots",
  },
  {
    id: "recordings",
    label: "Session recordings",
    description: "Older than 14 days",
    bytes: 9.4 * GB,
    kind: "recordings",
  },
  { id: "traffic", label: "Captured traffic", description: "Older than 3 days", bytes: 2.7 * GB, kind: "traffic" },
  { id: "logs", label: "Logcat", bytes: 1.9 * GB, kind: "logs" },
  { id: "caches", label: "Image build caches", bytes: 1.8 * GB, kind: "caches" },
  {
    id: "artifacts",
    label: "Skill artifacts",
    description: "Runs past the last 20",
    bytes: 640 * MB,
    kind: "artifacts",
  },
  {
    id: "pinned",
    label: "Pinned snapshots",
    bytes: 4 * GB,
    kind: "snapshots",
    disabledReason: "Pinned snapshots stay until you unpin them.",
  },
] as const
