export type StackCategory = "ai" | "tools" | "backend" | "cloud" | "interface";

export interface Technology {
  name: string;
  icon: string;
  category: StackCategory;
}
