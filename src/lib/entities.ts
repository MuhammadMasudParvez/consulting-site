import type { FieldGroup } from "./fields";

export interface EntityConfig {
  key: string;
  table: string;
  label: string;
  singular: string;
  description: string;
  groups: FieldGroup[];
  /** Columns shown in the list */
  columns: { name: string; label: string; kind?: "date" | "status" | "image" }[];
  titleField: string;
  /** Columns searched by the list search box */
  search: string[];
  slugFrom?: string;
  orderable?: boolean;
  publish?: { column: string; on: string | number; off: string | number; onLabel: string; offLabel: string };
  featured?: boolean;
  defaultOrder: string;
  publicPath?: (row: Record<string, unknown>) => string;
}

const publishToggle = { column: "is_published", on: 1, off: 0, onLabel: "Published", offLabel: "Hidden" };

export const ENTITIES: Record<string, EntityConfig> = {
  services: {
    key: "services",
    table: "services",
    label: "Services",
    singular: "service",
    description: "The services listed on your website. Use the arrows to change the order.",
    titleField: "title",
    search: ["title", "summary"],
    slugFrom: "title",
    orderable: true,
    featured: true,
    publish: publishToggle,
    defaultOrder: "sort_order, id",
    publicPath: (r) => `/services/${r.slug}`,
    columns: [{ name: "image_url", label: "", kind: "image" }, { name: "title", label: "Title" }, { name: "is_published", label: "Status", kind: "status" }],
    groups: [
      {
        title: "Basic information",
        fields: [
          { name: "title", label: "Title", type: "text", required: true, max: 120 },
          { name: "slug", label: "Web address (slug)", type: "text", max: 80, help: "Leave empty to create it from the title. Only letters, numbers and dashes." },
          { name: "summary", label: "Short summary", type: "textarea", max: 400, help: "One or two sentences shown in service lists." },
          { name: "description", label: "Full description", type: "textarea", max: 6000, help: "Leave an empty line between paragraphs." },
          { name: "image_url", label: "Image", type: "image" },
        ],
      },
      {
        title: "Details",
        fields: [
          { name: "benefits", label: "Benefits", type: "lines", help: "One per line." },
          { name: "deliverables", label: "Deliverables (what the client receives)", type: "lines", help: "One per line." },
          { name: "suitable_for", label: "Suitable clients", type: "lines", help: "One per line." },
        ],
      },
      {
        title: "Button and visibility",
        fields: [
          { name: "cta_label", label: "Button text", type: "text", max: 60, half: true },
          { name: "cta_url", label: "Button link", type: "text", max: 300, half: true, placeholder: "/booking" },
          { name: "is_published", label: "Published (visible on the website)", type: "toggle", half: true },
          { name: "is_featured", label: "Featured on the home page", type: "toggle", half: true },
          { name: "sort_order", label: "Display order", type: "number", half: true, help: "Smaller numbers appear first." },
        ],
      },
    ],
  },
  projects: {
    key: "projects",
    table: "projects",
    label: "Projects",
    singular: "project",
    description: "Case studies and portfolio. Only publish real projects and results you can stand behind.",
    titleField: "title",
    search: ["title", "client_name", "industry"],
    slugFrom: "title",
    orderable: true,
    featured: true,
    publish: publishToggle,
    defaultOrder: "sort_order, id",
    publicPath: (r) => `/projects/${r.slug}`,
    columns: [{ name: "cover_image_url", label: "", kind: "image" }, { name: "title", label: "Title" }, { name: "industry", label: "Industry" }, { name: "is_published", label: "Status", kind: "status" }],
    groups: [
      {
        title: "Basic information",
        fields: [
          { name: "title", label: "Project title", type: "text", required: true, max: 160 },
          { name: "slug", label: "Web address (slug)", type: "text", max: 80, help: "Leave empty to create it from the title." },
          { name: "client_name", label: "Client or business name", type: "text", max: 120, half: true },
          { name: "industry", label: "Industry", type: "text", max: 80, half: true },
          { name: "project_date", label: "Project date", type: "month", half: true },
          { name: "cover_image_url", label: "Cover image", type: "image" },
        ],
      },
      {
        title: "Case study",
        fields: [
          { name: "overview", label: "Overview", type: "textarea", max: 2000 },
          { name: "problem", label: "Problem", type: "textarea", max: 6000 },
          { name: "strategy", label: "Strategy", type: "textarea", max: 6000 },
          { name: "execution", label: "Execution", type: "textarea", max: 6000 },
          { name: "results", label: "Results", type: "textarea", max: 6000 },
        ],
      },
      { title: "Gallery", fields: [{ name: "gallery", label: "Gallery images", type: "gallery" }] },
      {
        title: "Visibility",
        fields: [
          { name: "is_published", label: "Published", type: "toggle", half: true },
          { name: "is_featured", label: "Featured on the home page", type: "toggle", half: true },
          { name: "sort_order", label: "Display order", type: "number", half: true },
        ],
      },
    ],
  },
  blog: {
    key: "blog",
    table: "blog_posts",
    label: "Blog posts",
    singular: "post",
    description: "Write, edit and publish articles.",
    titleField: "title",
    search: ["title", "excerpt"],
    slugFrom: "title",
    featured: true,
    publish: { column: "status", on: "published", off: "draft", onLabel: "Published", offLabel: "Draft" },
    defaultOrder: "COALESCE(published_at, created_at) DESC",
    publicPath: (r) => `/blog/${r.slug}`,
    columns: [{ name: "cover_image_url", label: "", kind: "image" }, { name: "title", label: "Title" }, { name: "status", label: "Status", kind: "status" }, { name: "published_at", label: "Date", kind: "date" }],
    groups: [
      {
        title: "Article",
        fields: [
          { name: "title", label: "Title", type: "text", required: true, max: 200 },
          { name: "excerpt", label: "Short summary", type: "textarea", max: 400, help: "Shown in article lists and under the title." },
          { name: "content_html", label: "Content", type: "richtext" },
          { name: "cover_image_url", label: "Cover image", type: "image" },
        ],
      },
      {
        title: "Publishing",
        fields: [
          { name: "status", label: "Status", type: "select", options: [{ value: "draft", label: "Draft (not visible)" }, { value: "published", label: "Published" }], half: true },
          { name: "published_at", label: "Publication date", type: "date", half: true, help: "Leave empty to use today when publishing. A future date schedules the post." },
          { name: "category_id", label: "Category", type: "select", options: [], half: true },
          { name: "tags", label: "Tags", type: "tags", half: true, help: "Separate with commas, e.g. marketing, SMEs" },
          { name: "author_name", label: "Author name", type: "text", max: 80, half: true, help: "Leave empty to use your name." },
          { name: "is_featured", label: "Featured post", type: "toggle", half: true },
        ],
      },
      {
        title: "Search engines (SEO)",
        fields: [
          { name: "slug", label: "Web address (slug)", type: "text", max: 80, help: "Leave empty to create it from the title." },
          { name: "seo_title", label: "SEO title", type: "text", max: 70, help: "Optional. Up to about 60 characters." },
          { name: "seo_description", label: "SEO description", type: "textarea", max: 170, help: "Optional. Up to about 155 characters." },
        ],
      },
    ],
  },
  categories: {
    key: "categories",
    table: "blog_categories",
    label: "Blog categories",
    singular: "category",
    description: "Group your articles into topics.",
    titleField: "name",
    search: ["name"],
    slugFrom: "name",
    orderable: true,
    defaultOrder: "sort_order, name",
    columns: [{ name: "name", label: "Name" }, { name: "slug", label: "Slug" }],
    groups: [
      {
        title: "Category",
        fields: [
          { name: "name", label: "Name", type: "text", required: true, max: 60 },
          { name: "slug", label: "Web address (slug)", type: "text", max: 60 },
          { name: "description", label: "Description", type: "textarea", max: 300 },
          { name: "sort_order", label: "Display order", type: "number" },
        ],
      },
    ],
  },
  testimonials: {
    key: "testimonials",
    table: "testimonials",
    label: "Testimonials",
    singular: "testimonial",
    description: "Client quotes. Only publish real words from real clients, with their permission.",
    titleField: "client_name",
    search: ["client_name", "company", "quote"],
    orderable: true,
    featured: true,
    publish: publishToggle,
    defaultOrder: "sort_order, id",
    columns: [{ name: "photo_url", label: "", kind: "image" }, { name: "client_name", label: "Client" }, { name: "company", label: "Company" }, { name: "is_published", label: "Status", kind: "status" }],
    groups: [
      {
        title: "Testimonial",
        fields: [
          { name: "client_name", label: "Client name", type: "text", required: true, max: 100, half: true },
          { name: "designation", label: "Designation", type: "text", max: 100, half: true },
          { name: "company", label: "Company", type: "text", max: 120, half: true },
          { name: "photo_url", label: "Client photo", type: "image", half: true },
          { name: "quote", label: "Testimonial", type: "textarea", required: true, max: 1500 },
          { name: "is_published", label: "Published", type: "toggle", half: true },
          { name: "is_featured", label: "Show on the home page", type: "toggle", half: true },
          { name: "sort_order", label: "Display order", type: "number", half: true },
        ],
      },
    ],
  },
  faqs: {
    key: "faqs",
    table: "faqs",
    label: "FAQ",
    singular: "question",
    description: "Frequently asked questions shown on the home page.",
    titleField: "question",
    search: ["question", "answer"],
    orderable: true,
    publish: publishToggle,
    defaultOrder: "sort_order, id",
    columns: [{ name: "question", label: "Question" }, { name: "is_published", label: "Status", kind: "status" }],
    groups: [
      {
        title: "Question",
        fields: [
          { name: "question", label: "Question", type: "text", required: true, max: 250 },
          { name: "answer", label: "Answer", type: "textarea", required: true, max: 3000 },
          { name: "is_published", label: "Published", type: "toggle", half: true },
          { name: "sort_order", label: "Display order", type: "number", half: true },
        ],
      },
    ],
  },
};

export function getEntity(key: string): EntityConfig | null {
  return Object.prototype.hasOwnProperty.call(ENTITIES, key) ? ENTITIES[key] : null;
}

export function allFields(cfg: EntityConfig) {
  return cfg.groups.flatMap((g) => g.fields);
}
