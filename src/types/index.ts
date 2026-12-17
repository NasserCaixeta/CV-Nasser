export type StackCategory = "ai" | "backend" | "interface";

export interface Technology {
  name: string;
  icon: string;
  category: StackCategory;
}
