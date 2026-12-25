const CATEGORY_LABELS: Record<string, string> = {
  browsers: "Browsers",
  launchers: "Launchers",
  terminals: "Terminals",
  editors: "Editors",
  ai: "AI",
  design: "Design",
  "window-tools": "Window Tools",
  notes: "Notes",
  utilities: "Utilities",
  media: "Media",
  "dev-tools": "Dev Tools",
  communication: "Communication",
  security: "Security",
};

const PRESET_LABELS: Record<string, string> = {
  minimal: "Minimal",
  developer: "Developer",
  "developer-no-ai": "Developer (No AI)",
  web: "Web",
  java: "Java",
  devops: "DevOps",
  designer: "Designer",
  student: "Student",
  gamer: "Gamer",
};

export function formatPresetLabel(preset: string): string {
  return (
    PRESET_LABELS[preset] ??
    preset
      .split("-")
      .map((part) => (part[0] ? part[0].toUpperCase() + part.slice(1) : ""))
      .join(" ")
  );
}

export function formatCategoryLabel(category: string): string {
  return (
    CATEGORY_LABELS[category] ??
    category
      .split("-")
      .map((part) => (part[0] ? part[0].toUpperCase() + part.slice(1) : ""))
      .join(" ")
  );
}
