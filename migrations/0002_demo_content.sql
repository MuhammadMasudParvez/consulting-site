-- Demo content so the site looks complete on first launch.
-- Everything here is editable or deletable from the admin dashboard.
-- Case studies and testimonials are clearly marked as samples: replace them with real ones.

INSERT INTO services (slug, title, summary, description, benefits, deliverables, suitable_for, cta_label, cta_url, sort_order, is_published, is_featured) VALUES
('business-consulting', 'Business Consulting',
 'Clear decisions on pricing, operations and priorities, made with someone who looks at the whole business.',
 'We review how your business makes money today, where it leaks time and margin, and what to fix first. You leave with a short, ranked plan rather than a thick report.',
 '["A clear view of what is working and what is not","A ranked list of priorities for the next 90 days","Better pricing and offer structure","Decisions backed by numbers, not guesswork"]',
 '["Business health review","90-day action plan","Pricing and offer recommendations","Monthly review call (optional)"]',
 '["Owners of small and medium-sized businesses","Founders who feel stuck after early growth","Family businesses planning the next stage"]',
 'Book a consultation', '/booking', 1, 1, 1),
('digital-marketing-strategy', 'Digital Marketing Strategy',
 'A marketing plan built around your customers and budget, across the channels that actually reach them.',
 'Instead of posting everywhere and hoping, we decide who you are speaking to, what you want them to do, and which channels deserve your money and time.',
 '["Focus on the channels that bring customers","A content and campaign calendar you can follow","Clear numbers to track every month","Less wasted ad spend"]',
 '["Audience and competitor research","Channel strategy","12-week content and campaign plan","Measurement dashboard setup"]',
 '["Businesses spending on ads without clear results","Brands entering international markets","Teams that need a plan their staff can run"]',
 'Book a consultation', '/booking', 2, 1, 1),
('business-growth-consulting', 'Business Growth Consulting',
 'Find the next stage of growth: new customers, new markets, or more value from the customers you have.',
 'We map where growth can realistically come from, test the most promising ideas with small experiments, and scale what works.',
 '["Growth options compared side by side","Small, low-risk experiments before big spending","Repeatable sales and referral systems"]',
 '["Growth opportunity map","Experiment plan with success measures","Sales process review","Quarterly growth review"]',
 '["Businesses ready to expand","Startups looking for product-market fit","Companies entering Bangladesh or international markets"]',
 'Book a consultation', '/booking', 3, 1, 1),
('brand-strategy', 'Brand Strategy',
 'Decide what your brand stands for and say it consistently, so the right customers recognise and trust you.',
 'We define your positioning, voice and visual direction, and turn them into simple guidelines your team and designers can use.',
 '["A clear position against competitors","A consistent voice across every channel","Easier briefs for designers and agencies"]',
 '["Positioning statement","Messaging framework","Brand voice guide","Visual direction brief"]',
 '["New businesses preparing to launch","Brands that look inconsistent across channels","Personal brands and professionals"]',
 'Book a consultation', '/booking', 4, 1, 0),
('marketing-audit', 'Marketing Audit',
 'An honest review of your website, social media, ads and content, with a clear list of what to fix.',
 'We look at what you are already doing, compare it with competitors, and show you where attention and money are being wasted.',
 '["Know exactly what to stop, start and keep","Quick wins you can apply the same week","An outside view without agency sales pressure"]',
 '["Website and funnel review","Social media and content review","Ads account review","Prioritised fix list"]',
 '["Businesses unsure why marketing is not working","Owners before hiring an agency","Teams preparing a new campaign"]',
 'Book a consultation', '/booking', 5, 1, 0),
('digital-business-development', 'Digital Business Development',
 'Take an offline business online, or build a digital product or service line on top of what you already do.',
 'From choosing tools to setting up online sales and service delivery, we plan the move step by step so it fits your team and budget.',
 '["A realistic digital roadmap","The right tools without overspending","Online sales and enquiry systems that work"]',
 '["Digital readiness review","Tool and platform recommendations","Online sales setup plan","Team handover guide"]',
 '["Traditional businesses moving online","Service providers launching digital products","SMEs modernising operations"]',
 'Book a consultation', '/booking', 6, 1, 0);

INSERT INTO projects (slug, title, client_name, industry, overview, problem, strategy, execution, results, project_date, sort_order, is_published, is_featured) VALUES
('sample-retail-growth-plan', 'Sample case study: retail growth plan', 'Sample client (replace)', 'Retail',
 'This is a sample case study that shows how a project page is laid out. Replace it with a real project from the admin dashboard.',
 'Describe the challenge your client faced before working with you.',
 'Explain the strategy you recommended and why.',
 'Describe the steps you took to put the strategy into action.',
 'Share real, verifiable results here. Remove this sample before launch.',
 '2026-01', 1, 1, 1),
('sample-brand-repositioning', 'Sample case study: brand repositioning', 'Sample client (replace)', 'Professional services',
 'A second sample case study. Edit or delete it in Admin → Projects.',
 'Describe the problem.', 'Describe the strategy.', 'Describe the execution.', 'Describe the results.',
 '2025-11', 2, 1, 1),
('sample-digital-launch', 'Sample case study: digital launch', 'Sample client (replace)', 'Education',
 'A third sample case study. Edit or delete it in Admin → Projects.',
 'Describe the problem.', 'Describe the strategy.', 'Describe the execution.', 'Describe the results.',
 '2025-08', 3, 1, 1);

INSERT INTO testimonials (client_name, designation, company, quote, sort_order, is_published, is_featured) VALUES
('Client name', 'Founder', 'Company name', 'Sample testimonial. Replace this with a real quote from a client, with their permission, in Admin → Testimonials.', 1, 1, 1),
('Client name', 'Managing Director', 'Company name', 'Sample testimonial. Only publish words your client actually said.', 2, 1, 1),
('Client name', 'Marketing Lead', 'Company name', 'Sample testimonial. You can hide or delete this from the dashboard.', 3, 1, 1);

INSERT INTO faqs (question, answer, sort_order, is_published) VALUES
('How does the first consultation work?', 'You send a booking request with your preferred date and time. I confirm by email or WhatsApp, and we meet online to understand your business, goals and current challenges.', 1, 1),
('Do you work with clients outside Bangladesh?', 'Yes. I work with clients in Bangladesh and internationally. Meetings happen online, so location is not a barrier.', 2, 1),
('What size of business do you work with?', 'Mostly entrepreneurs, startups and small and medium-sized businesses. If you are unsure whether we are a good fit, send a message and ask.', 3, 1),
('Do you run the marketing for me?', 'My focus is strategy and planning. I can help you brief your team, freelancers or agency, and review progress with you.', 4, 1),
('How much do your services cost?', 'It depends on the scope. After the first conversation you receive a clear proposal with the price before any work begins.', 5, 1);

INSERT INTO blog_categories (name, slug, description, sort_order) VALUES
('Business Strategy', 'business-strategy', 'Planning, priorities and decision-making for growing businesses.', 1),
('Digital Marketing', 'digital-marketing', 'Practical marketing advice for small and medium-sized businesses.', 2),
('Branding', 'branding', 'Positioning, messaging and brand consistency.', 3);

INSERT INTO blog_tags (name, slug) VALUES ('Planning', 'planning'), ('SMEs', 'smes'), ('Marketing', 'marketing'), ('Brand', 'brand');

INSERT INTO blog_posts (slug, title, excerpt, content_html, category_id, author_name, status, is_featured, seo_title, seo_description, reading_minutes, published_at) VALUES
('three-questions-before-you-spend-on-marketing', 'Three questions to answer before you spend on marketing',
 'Before you pay for ads or hire an agency, get clear on who you serve, what you offer and how you will measure success.',
 '<p>Many small businesses start marketing by choosing a channel: "we need Facebook ads" or "we need a website". The channel comes last. Three questions come first.</p><h2>1. Who exactly is the customer?</h2><p>Describe one real customer: their job, their problem, and what they tried before finding you. If you cannot describe them, your marketing will speak to nobody in particular.</p><h2>2. Why should they choose you?</h2><p>Write one sentence that explains what you do better or differently. If the sentence could describe any competitor, keep working on it.</p><h2>3. What does success look like in numbers?</h2><p>Pick one or two measures, such as enquiries per week or cost per new customer, and write down today''s number. Without a starting point you cannot tell whether anything worked.</p><p>Answer these three questions and every later decision becomes easier.</p>',
 2, 'Your Name', 'published', 1, '', '', 2, '2026-10-20T09:00:00.000Z'),
('a-90-day-plan-beats-a-five-year-plan', 'Why a 90-day plan beats a five-year plan for small businesses',
 'Long plans feel safe but rarely survive contact with reality. A focused 90-day plan keeps you moving and learning.',
 '<p>Five-year plans are useful for direction, but they are poor tools for weekly decisions. Most small businesses do better with a short, focused plan.</p><h2>Choose three priorities</h2><p>Pick no more than three outcomes for the next 90 days. Everything else waits.</p><h2>Break them into weekly actions</h2><p>Each priority needs a few concrete actions with an owner and a date.</p><h2>Review every two weeks</h2><p>Check progress, remove what is not working, and adjust. At the end of 90 days, start again with what you learned.</p>',
 1, 'Your Name', 'published', 0, '', '', 2, '2026-09-15T09:00:00.000Z'),
('consistent-brand-small-budget', 'Building a consistent brand on a small budget',
 'Consistency matters more than expensive design. Here is how to look and sound like one business everywhere.',
 '<p>A consistent brand builds trust, and it does not need a large budget.</p><h2>Write down your basics</h2><p>Your colours, fonts, logo files and a few sentences about how you speak to customers. Keep them in one shared document.</p><h2>Use templates</h2><p>Create simple templates for social posts, proposals and invoices so everything looks related.</p><h2>Check every new piece</h2><p>Before anything is published, compare it with your basics. Small, repeated consistency is what customers remember.</p>',
 3, 'Your Name', 'published', 0, '', '', 2, '2026-08-02T09:00:00.000Z');

INSERT INTO blog_post_tags (post_id, tag_id) VALUES (1, 3), (1, 2), (2, 1), (2, 2), (3, 4);
