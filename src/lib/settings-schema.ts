import type { FieldGroup } from "./fields";

export type SettingsKey = "identity" | "contact" | "home" | "about" | "seo";

type Item = { title: string; text: string };

export const DEFAULTS = {
  identity: {
    site_name: "Your Name Consulting",
    owner_name: "Your Name",
    tagline: "Business & Digital Marketing Consultant",
    site_description: "Strategy for entrepreneurs, startups and growing businesses in Bangladesh and around the world.",
    site_url: "",
    logo_url: "",
    favicon_url: "",
    profile_image_url: "",
    footer_text: "Business consulting and digital marketing strategy for growing companies.",
    color_primary: "#0F3D32",
    color_accent: "#B07A34",
  },
  contact: {
    email: "hello@example.com",
    phone: "+880 1XXX-XXXXXX",
    whatsapp: "",
    location: "Dhaka, Bangladesh · Working with clients worldwide",
    office_hours: "Sunday to Thursday, 10:00 to 18:00 (GMT+6)",
    calendly_url: "",
    linkedin: "",
    facebook: "",
    instagram: "",
    x: "",
    youtube: "",
  },
  home: {
    hero_heading: "Clear strategy for businesses ready to grow",
    hero_description:
      "I help entrepreneurs and growing companies decide what to focus on, build brands people trust, and turn marketing into measurable results.",
    hero_image_url: "",
    primary_cta_label: "Book a consultation",
    primary_cta_url: "/booking",
    secondary_cta_label: "Explore services",
    secondary_cta_url: "/services",
    about_heading: "A consultant who works on the whole business, not just the marketing",
    about_text:
      "Write a short introduction here: who you are, who you help and how you work. Edit this text in Admin → Homepage.",
    about_image_url: "",
    services_heading: "How I can help",
    services_intro: "Focused services for each stage of growth. Every engagement starts with understanding your business.",
    why_heading: "Why work with me",
    why_items: [
      { title: "Strategy before tactics", text: "We agree on goals and priorities before spending on channels or campaigns." },
      { title: "Plain language", text: "Clear recommendations you and your team can act on, without jargon." },
      { title: "Local and international view", text: "Experience with Bangladeshi and international markets, customers and expectations." },
      { title: "Measured progress", text: "Every plan comes with simple numbers to track, so you can see what is working." },
    ] as Item[],
    process_heading: "How we work together",
    process_steps: [
      { title: "Discovery call", text: "We talk about your business, goals and challenges." },
      { title: "Review", text: "I review your numbers, marketing and competitors." },
      { title: "Strategy", text: "You receive a clear, ranked plan with responsibilities and timelines." },
      { title: "Implementation support", text: "We meet regularly to review progress and adjust the plan." },
    ] as Item[],
    projects_heading: "Selected work",
    achievements_heading: "At a glance",
    achievements: [
      { title: "00+", text: "Replace with a real number, e.g. businesses advised" },
      { title: "00+", text: "Replace with a real number, e.g. years of experience" },
      { title: "00", text: "Replace with a real number, e.g. countries served" },
    ] as Item[],
    testimonials_heading: "What clients say",
    blog_heading: "Latest insights",
    faq_heading: "Frequently asked questions",
    final_cta_heading: "Ready to talk about your business?",
    final_cta_text: "Book a free introductory consultation. We will look at where you are and what to do next.",
    final_cta_label: "Book a consultation",
    final_cta_url: "/booking",
    show_projects: true,
    show_achievements: true,
    show_testimonials: true,
    show_blog: true,
    show_faq: true,
  },
  about: {
    name: "Your Name",
    role: "Business Consultant & Digital Marketing Strategist",
    intro: "A one or two sentence introduction about yourself. Edit in Admin → About.",
    biography:
      "Write your professional biography here: your background, the kind of businesses you have worked with and what you focus on today.",
    story: "Share the personal story of how you started consulting and why you care about this work.",
    philosophy: "Describe your professional philosophy: the beliefs that guide how you advise clients.",
    expertise: ["Business strategy", "Digital marketing strategy", "Brand positioning", "Growth planning"],
    skills: ["Market research", "Marketing audits", "Campaign planning", "Analytics and reporting", "Workshop facilitation"],
    mission: "Write your mission here.",
    vision: "Write your vision here.",
    approach: [
      { title: "Listen first", text: "Understand the business, the people and the numbers before recommending anything." },
      { title: "Keep it practical", text: "Recommend what your team can actually carry out with the resources you have." },
      { title: "Measure and adjust", text: "Track progress and change course when the results say so." },
    ] as Item[],
    profile_image_url: "",
    cta_heading: "Let's work on your next stage of growth",
    cta_text: "Tell me about your business and I will suggest the best way to start.",
  },
  seo: {
    title_suffix: "",
    default_description: "",
    og_image_url: "",
    twitter_handle: "",
  },
};

export type Settings = typeof DEFAULTS;

const repeaterFields = [
  { name: "title", label: "Title", type: "text" as const },
  { name: "text", label: "Text", type: "textarea" as const },
];

export const SETTINGS_FORMS: Record<SettingsKey, { title: string; description: string; groups: FieldGroup[] }> = {
  identity: {
    title: "Website identity",
    description: "Your website name, logo, colours and footer.",
    groups: [
      {
        title: "Name and description",
        fields: [
          { name: "site_name", label: "Website name", type: "text", required: true, max: 80, half: true },
          { name: "owner_name", label: "Your name", type: "text", max: 80, half: true },
          { name: "tagline", label: "Tagline", type: "text", max: 120, help: "Shown under your name in search results and the footer." },
          { name: "site_description", label: "Website description", type: "textarea", max: 300, help: "Used by Google and social media previews." },
          { name: "site_url", label: "Website address", type: "url", placeholder: "https://your-site.workers.dev", help: "Your live address. Change it if you connect a custom domain later." },
        ],
      },
      {
        title: "Logo and images",
        fields: [
          { name: "logo_url", label: "Logo", type: "image", help: "PNG or SVG-like logo on a transparent background works best. Leave empty to show the website name as text.", half: true },
          { name: "favicon_url", label: "Favicon (browser tab icon)", type: "image", help: "A square image, at least 64×64.", half: true },
          { name: "profile_image_url", label: "Profile photo", type: "image", help: "Used on the home and about pages when no other photo is set." },
        ],
      },
      {
        title: "Brand colours",
        description: "Primary is used for dark sections and buttons; accent for highlights. Keep enough contrast with white text.",
        fields: [
          { name: "color_primary", label: "Primary colour", type: "color", half: true },
          { name: "color_accent", label: "Accent colour", type: "color", half: true },
        ],
      },
      { title: "Footer", fields: [{ name: "footer_text", label: "Footer text", type: "textarea", max: 300 }] },
    ],
  },
  contact: {
    title: "Contact & social",
    description: "How visitors reach you. Empty fields are hidden on the website.",
    groups: [
      {
        title: "Contact details",
        fields: [
          { name: "email", label: "Email", type: "email", half: true },
          { name: "phone", label: "Phone", type: "text", half: true },
          { name: "whatsapp", label: "WhatsApp number", type: "text", placeholder: "+8801XXXXXXXXX", help: "Include the country code. Visitors get a one-click WhatsApp button.", half: true },
          { name: "office_hours", label: "Working hours", type: "text", half: true },
          { name: "location", label: "Business location", type: "text" },
        ],
      },
      {
        title: "Calendly",
        fields: [
          { name: "calendly_url", label: "Calendly link", type: "url", placeholder: "https://calendly.com/your-name/30min", help: "Optional. When set, the booking page also shows your Calendly calendar. Leave empty to use only the built-in booking request form." },
        ],
      },
      {
        title: "Social media",
        fields: [
          { name: "linkedin", label: "LinkedIn", type: "url", half: true },
          { name: "facebook", label: "Facebook", type: "url", half: true },
          { name: "instagram", label: "Instagram", type: "url", half: true },
          { name: "x", label: "X (Twitter)", type: "url", half: true },
          { name: "youtube", label: "YouTube", type: "url", half: true },
        ],
      },
    ],
  },
  home: {
    title: "Homepage",
    description: "Every section of the home page. Services, projects, testimonials, blog posts and FAQs come from their own sections in the menu.",
    groups: [
      {
        title: "Hero (top of the page)",
        fields: [
          { name: "hero_heading", label: "Heading", type: "text", required: true, max: 140 },
          { name: "hero_description", label: "Description", type: "textarea", max: 400 },
          { name: "hero_image_url", label: "Hero image", type: "image", help: "Optional portrait or photo. If empty, your profile photo is used." },
          { name: "primary_cta_label", label: "Main button text", type: "text", half: true },
          { name: "primary_cta_url", label: "Main button link", type: "text", half: true },
          { name: "secondary_cta_label", label: "Second button text", type: "text", half: true },
          { name: "secondary_cta_url", label: "Second button link", type: "text", half: true },
        ],
      },
      {
        title: "About section",
        fields: [
          { name: "about_heading", label: "Heading", type: "text" },
          { name: "about_text", label: "Text", type: "textarea", max: 1500 },
          { name: "about_image_url", label: "Image", type: "image" },
        ],
      },
      {
        title: "Services section",
        fields: [
          { name: "services_heading", label: "Heading", type: "text" },
          { name: "services_intro", label: "Introduction", type: "textarea" },
        ],
      },
      {
        title: "Why work with me",
        fields: [
          { name: "why_heading", label: "Heading", type: "text" },
          { name: "why_items", label: "Reasons", type: "repeater", fields: repeaterFields },
        ],
      },
      {
        title: "Work process",
        fields: [
          { name: "process_heading", label: "Heading", type: "text" },
          { name: "process_steps", label: "Steps (in order)", type: "repeater", fields: repeaterFields },
        ],
      },
      {
        title: "Achievements",
        description: "Only use real, verifiable numbers.",
        fields: [
          { name: "show_achievements", label: "Show this section", type: "toggle" },
          { name: "achievements_heading", label: "Heading", type: "text" },
          { name: "achievements", label: "Figures", type: "repeater", fields: [
            { name: "title", label: "Number or short figure", type: "text" },
            { name: "text", label: "What it means", type: "text" },
          ] },
        ],
      },
      {
        title: "Other sections",
        fields: [
          { name: "show_projects", label: "Show featured projects", type: "toggle", half: true },
          { name: "projects_heading", label: "Projects heading", type: "text", half: true },
          { name: "show_testimonials", label: "Show testimonials", type: "toggle", half: true },
          { name: "testimonials_heading", label: "Testimonials heading", type: "text", half: true },
          { name: "show_blog", label: "Show latest articles", type: "toggle", half: true },
          { name: "blog_heading", label: "Blog heading", type: "text", half: true },
          { name: "show_faq", label: "Show FAQ", type: "toggle", half: true },
          { name: "faq_heading", label: "FAQ heading", type: "text", half: true },
        ],
      },
      {
        title: "Final call to action",
        fields: [
          { name: "final_cta_heading", label: "Heading", type: "text" },
          { name: "final_cta_text", label: "Text", type: "textarea" },
          { name: "final_cta_label", label: "Button text", type: "text", half: true },
          { name: "final_cta_url", label: "Button link", type: "text", half: true },
        ],
      },
    ],
  },
  about: {
    title: "About page",
    description: "Your story, expertise and approach.",
    groups: [
      {
        title: "Introduction",
        fields: [
          { name: "name", label: "Name", type: "text", required: true, half: true },
          { name: "role", label: "Professional title", type: "text", half: true },
          { name: "intro", label: "Short introduction", type: "textarea", max: 500 },
          { name: "profile_image_url", label: "Profile photo", type: "image" },
        ],
      },
      {
        title: "Story",
        fields: [
          { name: "biography", label: "Professional biography", type: "textarea", max: 4000, help: "Leave an empty line between paragraphs." },
          { name: "story", label: "Personal story", type: "textarea", max: 4000 },
          { name: "philosophy", label: "Professional philosophy", type: "textarea", max: 2000 },
        ],
      },
      {
        title: "Expertise and skills",
        fields: [
          { name: "expertise", label: "Areas of expertise", type: "lines", help: "One per line.", half: true },
          { name: "skills", label: "Skills", type: "lines", help: "One per line.", half: true },
        ],
      },
      {
        title: "Mission, vision and approach",
        fields: [
          { name: "mission", label: "Mission", type: "textarea", half: true },
          { name: "vision", label: "Vision", type: "textarea", half: true },
          { name: "approach", label: "Work approach", type: "repeater", fields: repeaterFields },
        ],
      },
      {
        title: "Call to action",
        fields: [
          { name: "cta_heading", label: "Heading", type: "text" },
          { name: "cta_text", label: "Text", type: "textarea" },
        ],
      },
    ],
  },
  seo: {
    title: "Search & sharing",
    description: "How your site appears on Google and when shared on social media.",
    groups: [
      {
        title: "Defaults",
        fields: [
          { name: "title_suffix", label: "Title suffix", type: "text", placeholder: "Your Name Consulting", help: "Added after every page title. Leave empty to use the website name." },
          { name: "default_description", label: "Default description", type: "textarea", max: 300, help: "Used when a page has no description of its own. Leave empty to use the website description." },
          { name: "og_image_url", label: "Default sharing image", type: "image", help: "Shown when your pages are shared on Facebook, LinkedIn, WhatsApp. 1200×630 recommended." },
          { name: "twitter_handle", label: "X (Twitter) username", type: "text", placeholder: "@yourname" },
        ],
      },
    ],
  },
};
