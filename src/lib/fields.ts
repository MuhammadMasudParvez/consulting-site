// Field definitions shared by the admin forms (client) and the server-side validators.
export type FieldType =
  | "text" | "textarea" | "richtext" | "url" | "email" | "image" | "color"
  | "lines" | "number" | "date" | "month" | "toggle" | "select" | "repeater" | "tags" | "gallery";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  required?: boolean;
  max?: number;
  placeholder?: string;
  options?: { value: string; label: string }[];
  /** For repeater: sub fields (text/textarea only) */
  fields?: { name: string; label: string; type: "text" | "textarea" }[];
  /** Layout hint */
  half?: boolean;
}

export interface FieldGroup {
  title: string;
  description?: string;
  fields: Field[];
}
