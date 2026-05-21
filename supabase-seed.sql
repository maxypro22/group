-- =====================================================================
-- NMJ Group — Supabase seed
-- Paste this into Supabase SQL Editor → Run.
-- Idempotent: deletes existing rows for the seeded slugs before inserting.
-- Run this AFTER supabase-init.sql has created the tables.
-- =====================================================================

-- ----- Admin user -----------------------------------------------------
-- Email:    admin@nmj-group.qa
-- Password: ChangeMe!Now-2026   (bcrypt cost 12, pre-hashed below)
DELETE FROM "User" WHERE "email" = 'admin@nmj-group.qa';
INSERT INTO "User" ("id", "email", "passwordHash", "role")
VALUES (
    gen_random_uuid(),
    'admin@nmj-group.qa',
    '$2a$12$zCPFuZdajzTKnrDeVhI9UOX3E6D/Z0OJH4I.JphkDtR4ZTpkqRKSu',
    'admin'
);

-- ----- Wipe existing seeded pages (cascade deletes Sections + Revisions)
DELETE FROM "Page" WHERE "slug" IN ('home', 'about', 'divisions', 'contact');

-- ----- Home page ------------------------------------------------------
DO $$
DECLARE page_id TEXT := gen_random_uuid();
BEGIN
INSERT INTO "Page" ("id", "slug", "title", "seoTitle", "metaDescription", "canonicalUrl")
VALUES (
    page_id, 'home', 'Home',
    'NMJ Group | Diversified Business Group in Doha, Qatar',
    'NMJ Group is a diversified business group in Doha, Qatar, operating across Hospitality, Real Estate, Construction, Services, IT technology, and AI solutions.',
    'https://www.nmj-group.qa/'
);

INSERT INTO "Section" ("id","pageId","type","sortOrder","data") VALUES
(gen_random_uuid(), page_id, 'hero', 0, $json${"variant":"home","h1":"NMJ Group: Delivering Excellence Across Diversified Industries","paragraph":"A diversified business group based in Doha, Qatar, providing integrated solutions across Hospitality, Real Estate, Construction, Events, Services, Technology, and AI.","primaryCta":{"label":"Explore Our Divisions","href":"/divisions/"},"secondaryCta":{"label":"Get in Touch","href":"/contact/"}}$json$),
(gen_random_uuid(), page_id, 'snapshot', 1, $json${"h2":"A Legacy of Quality and Operational Excellence","cards":[{"title":"Headquarters","body":"Doha, Qatar","icon":"building"},{"title":"Core Sectors","body":"Hospitality, Real Estate, Construction, Events, Services, Technology, and AI","icon":"layers"},{"title":"Business Units","body":"8 Specialized Divisions","icon":"network"}]}$json$),
(gen_random_uuid(), page_id, 'core-identity', 2, $json${"h2":"Our Strategic Foundation","boxes":[{"title":"Vision","body":"To be a leading diversified group in Qatar and the region."},{"title":"Mission","body":"To deliver high-quality services and innovative solutions across our business sectors."},{"title":"Core Values","body":"Integrity, Excellence, Customer Focus, Innovation, and Teamwork."}]}$json$),
(gen_random_uuid(), page_id, 'divisions-summary', 3, $json${"h2":"Our Business Divisions","intro":"NMJ Group operates across multiple divisions, each serving a distinct sector while contributing to one shared standard of quality, service, and growth.","cards":[{"title":"Hospitality Division","body":"Hotels and restaurant operations focused on guest experience and service quality."},{"title":"Real Estate Division","body":"Property leasing, sales, and practical real estate support for modern residential and business needs."},{"title":"Construction Division","body":"Contracting, fit-out works, and technical project delivery for commercial and residential needs."},{"title":"Events Division","body":"Wedding planning, corporate events, and social celebrations with structured execution."},{"title":"Services Division","body":"Residential, office, and hospitality support services delivered with dependable daily operations."},{"title":"Technology Division","body":"Software systems and digital solutions that improve workflow and business efficiency."},{"title":"AI Division","body":"Intelligent automation and AI-driven systems for communication, workflow, and operations."}],"cta":{"label":"View All Divisions","href":"/divisions/"}}$json$),
(gen_random_uuid(), page_id, 'leadership-preview', 4, $json${"h2":"Driven by Experienced Leadership","text":"NMJ Group continues to grow through disciplined leadership, strategic direction, and a strong focus on long-term value creation across all divisions.","bullets":["Strategic Growth & Innovation","Integrated Business Solutions","Operational Accountability","Commitment to Value Creation"],"cta":{"label":"Read More About Us","href":"/about/"}}$json$),
(gen_random_uuid(), page_id, 'future-expansion', 5, $json${"h2":"Future Expansion Strategy","cards":[{"title":"Hospitality Expansion"},{"title":"Real Estate Development"},{"title":"Construction and Events Growth"},{"title":"Technology and AI Integration"}]}$json$),
(gen_random_uuid(), page_id, 'cta-band', 6, $json${"h2":"Connect with NMJ Group","paragraph":"For business inquiries, partnerships, or general information, contact our team in Doha, Qatar.","primaryCta":{"label":"Contact Us","href":"/contact/"},"secondaryCta":{"label":"Email Us","href":"mailto:info@nmj-group.qa"}}$json$);
END $$;

-- ----- About page -----------------------------------------------------
DO $$
DECLARE page_id TEXT := gen_random_uuid();
BEGIN
INSERT INTO "Page" ("id", "slug", "title", "seoTitle", "metaDescription", "canonicalUrl")
VALUES (
    page_id, 'about', 'About',
    'About NMJ Group | Diversified Business Group in Doha, Qatar',
    'Learn about NMJ Group, a diversified business group in Doha, Qatar, operating across Hospitality, Real Estate, Construction, Events, Services, Technology, and AI.',
    'https://www.nmj-group.qa/about/'
);

INSERT INTO "Section" ("id","pageId","type","sortOrder","data") VALUES
(gen_random_uuid(), page_id, 'hero', 0, $json${"variant":"sub","h1":"About NMJ Group","paragraph":"NMJ Group is a diversified business group based in Doha, Qatar, with operations across hospitality, real estate, construction, events, services, technology, and AI.","primaryCta":{"label":"Contact Our Team","href":"/contact/"}}$json$),
(gen_random_uuid(), page_id, 'about-text', 1, $json${"h2":"A Diversified Group Built for Modern Business","paragraphs":["NMJ Group brings together a portfolio of specialized divisions serving both individual and corporate needs across multiple industries in Qatar.","Our businesses span hospitality, dining, real estate, contracting, cleaning services, software, and AI-driven solutions, allowing us to operate across sectors while maintaining a clear standard of quality, reliability, and service.","At NMJ Group, we focus on long-term value, customer trust, and sustainable growth through a connected business structure and a shared commitment to excellence."]}$json$),
(gen_random_uuid(), page_id, 'what-drives-us', 2, $json${"h2":"What Drives Us","mission":"To deliver exceptional services across hospitality, real estate, contracting, technology, AI, and lifestyle sectors through quality, innovation, and reliability.","vision":"To be a leading diversified group in Qatar, recognized for excellence, innovation, and trust across all our sectors.","values":["Excellence","Integrity","Customer Focus","Innovation","Collaboration","Reliability","Sustainability"]}$json$),
(gen_random_uuid(), page_id, 'what-we-offer', 3, $json${"h2":"What We Offer","cards":[{"title":"Hotels & Restaurants","body":"We deliver hospitality and dining experiences through Sapphire Plaza Hotel and Steak Town Restaurant."},{"title":"Event Planning","body":"Al Anaqh Events & Wedding Planning provides tailored event solutions with creativity, precision, and smooth execution."},{"title":"Construction & Real Estate","body":"Through Al Emara Al Islamiya Trading & Contracting and Dania Real Estate, we provide practical property, contracting, and development support."},{"title":"Cleaning Services","body":"Dania Maids offers residential and commercial cleaning solutions with a focus on quality, hygiene, and dependable service."},{"title":"IT & AI Solutions","body":"NexIT Global and Five Nodes AI support business innovation through software, digital systems, automation, and AI-powered operational solutions."}]}$json$),
(gen_random_uuid(), page_id, 'leadership-message', 4, $json${"h2":"Message from Leadership","paragraphs":["At NMJ Group, our journey reflects ambition, resilience, and a clear purpose to create lasting value in Qatar.","Each division within our group is built on a commitment to quality, trust, and meaningful service for our clients, partners, and community.","As we continue to grow, we remain focused on progress, responsibility, innovation, and long-term impact across every sector we serve."]}$json$),
(gen_random_uuid(), page_id, 'cta-band', 5, $json${"h2":"Get in Touch with NMJ Group","paragraph":"For business inquiries, partnerships, or general information, contact NMJ Group in Doha, Qatar.","phone":"+974 44440085","email":"info@nmj-group.qa","primaryCta":{"label":"Contact Us","href":"/contact/"},"secondaryCta":{"label":"View All Divisions","href":"/divisions/"}}$json$);
END $$;

-- ----- Divisions page -------------------------------------------------
DO $$
DECLARE page_id TEXT := gen_random_uuid();
BEGIN
INSERT INTO "Page" ("id", "slug", "title", "seoTitle", "metaDescription", "canonicalUrl")
VALUES (
    page_id, 'divisions', 'Divisions',
    'NMJ Group Divisions | Hospitality, Real Estate, Construction, Events, Technology & AI',
    'Explore the business divisions of NMJ Group in Doha, Qatar, including hospitality, real estate, construction, events, services, technology, and AI solutions.',
    'https://www.nmj-group.qa/divisions/'
);

INSERT INTO "Section" ("id","pageId","type","sortOrder","data") VALUES
(gen_random_uuid(), page_id, 'hero', 0, $json${"variant":"sub","h1":"NMJ Group Divisions","paragraph":"Integrated business solutions across hospitality, real estate, construction, events, services, technology, and AI in Doha, Qatar.","primaryCta":{"label":"Contact Us","href":"/contact/"}}$json$),
(gen_random_uuid(), page_id, 'divisions-intro', 1, $json${"h2":"A Diversified Business Structure","paragraph":"NMJ Group operates across multiple divisions, each serving a distinct sector while contributing to one shared standard of quality, operational excellence, and long-term growth in Qatar."}$json$),
(gen_random_uuid(), page_id, 'division-block', 2, $json${"h2":"Hospitality Division","intro":"Hotels and restaurant operations focused on guest experience, service standards, and quality hospitality delivery in Doha.","brands":[{"name":"Sapphire Plaza Hotel","body":"A 4-star hotel in Doha offering rooms, restaurants, banquet halls, gym, and meeting facilities.","href":"https://sapphire-hotels.com/"},{"name":"Steak Town","body":"A premium steakhouse brand offering quality steaks and a modern dining experience in Doha.","href":"https://steaktown.qa/"}]}$json$),
(gen_random_uuid(), page_id, 'division-block', 3, $json${"h2":"Real Estate Division","intro":"Property leasing, sales, and real estate services designed to support modern residential and business needs.","brands":[{"name":"Dania Real Estate","body":"Property leasing, sales, investment advisory, and tenant relations support in Doha, Qatar.","href":"/contact/"}]}$json$),
(gen_random_uuid(), page_id, 'division-block', 4, $json${"h2":"Construction Division","intro":"Commercial and residential construction support with a focus on contracting, fit-out works, and project delivery.","brands":[{"name":"Al Emara Al Islamiya Trading & Contracting","body":"General contracting, interior works, and MEP services supporting practical development needs in Qatar.","href":"https://alemara.qa/"}]}$json$),
(gen_random_uuid(), page_id, 'division-block', 5, $json${"h2":"Events Division","intro":"Wedding planning, corporate events, and social celebrations delivered with creativity, coordination, and structured execution.","brands":[{"name":"Al Anaqh Events & Wedding Planning","body":"Wedding planning and professional event services for private and corporate occasions in Doha.","href":"https://alanaka.qa/"}]}$json$),
(gen_random_uuid(), page_id, 'division-block', 6, $json${"h2":"Services Division","intro":"Domestic and commercial support services delivered with trained teams, high standards, and dependable day-to-day service.","brands":[{"name":"Dania Maids","body":"Residential and office cleaning, deep cleaning, and hospitality support services in Doha, Qatar.","href":"https://dania-maids.com/"}]}$json$),
(gen_random_uuid(), page_id, 'division-block', 7, $json${"h2":"Technology Division","intro":"Digital transformation, software systems, and business technology solutions that improve workflow, control, and operational efficiency.","brands":[{"name":"NexIT Global","body":"Digital data management, software services, document systems, and workflow solutions for business operations.","href":"https://nexitglobal.com/"}]}$json$),
(gen_random_uuid(), page_id, 'division-block', 8, $json${"h2":"AI Division","intro":"Advanced AI and automation solutions built to support communication, workflow, analytics, and intelligent business operations.","brands":[{"name":"Five Nodes AI","body":"AI systems engineering, workflow automation, AI communication systems, and intelligent business support in Doha, Qatar.","href":"https://fivenodes.ai/"}]}$json$),
(gen_random_uuid(), page_id, 'future-expansion', 9, $json${"h2":"Future Expansion Strategy","cards":[{"title":"Hospitality Expansion"},{"title":"Real Estate Development"},{"title":"Growth in Construction and Events"},{"title":"Technology and AI Integration"}]}$json$),
(gen_random_uuid(), page_id, 'cta-band', 10, $json${"h2":"Connect with NMJ Group","paragraph":"For division-related inquiries, partnerships, or general business information, contact NMJ Group in Doha, Qatar.","phone":"+974 44440085","email":"info@nmj-group.qa","primaryCta":{"label":"Inquire Now","href":"/contact/"},"secondaryCta":{"label":"Email Us","href":"mailto:info@nmj-group.qa"}}$json$);
END $$;

-- ----- Contact page ---------------------------------------------------
DO $$
DECLARE page_id TEXT := gen_random_uuid();
BEGIN
INSERT INTO "Page" ("id", "slug", "title", "seoTitle", "metaDescription", "canonicalUrl")
VALUES (
    page_id, 'contact', 'Contact',
    'Contact NMJ Group | Business Inquiries in Doha, Qatar',
    'Get in touch with NMJ Group in Doha, Qatar for business inquiries, partnerships, or general information by phone, email, or office location.',
    'https://www.nmj-group.qa/contact/'
);

INSERT INTO "Section" ("id","pageId","type","sortOrder","data") VALUES
(gen_random_uuid(), page_id, 'hero', 0, $json${"variant":"sub","h1":"Contact NMJ Group","paragraph":"For business inquiries, partnerships, or general information, get in touch with NMJ Group in Doha, Qatar."}$json$),
(gen_random_uuid(), page_id, 'contact-info', 1, $json${"h2":"Get in Touch","cards":[{"title":"Location","value":"Doha, Qatar","href":"https://maps.app.goo.gl/NuSF7L8Y9TWVDGW17","icon":"map-pin"},{"title":"Phone","value":"+974 44440085","href":"tel:+97444440085","icon":"phone"},{"title":"Email","value":"info@nmj-group.qa","href":"mailto:info@nmj-group.qa","icon":"mail"},{"title":"LinkedIn","value":"NMJ Group on LinkedIn","href":"https://www.linkedin.com/company/nmj-qatar","icon":"linkedin"}]}$json$),
(gen_random_uuid(), page_id, 'contact-form', 2, $json${"h2":"Send Us a Message","intro":"Share your inquiry with our team and we will get back to you as soon as possible.","submitLabel":"Send Message","successMessage":"Thanks — we received your message and will be in touch soon."}$json$),
(gen_random_uuid(), page_id, 'map', 3, $json${"h2":"Our Location","paragraph":"NMJ Group is based in Doha, Qatar. Visit our office location or view us on Google Maps.","embedUrl":"https://www.google.com/maps?q=Al+Muftah+Plaza+Doha+Qatar&output=embed","captionLabel":"View NMJ Group on Google Maps & See Reviews","captionHref":"https://maps.app.goo.gl/NuSF7L8Y9TWVDGW17"}$json$),
(gen_random_uuid(), page_id, 'cta-band', 4, $json${"h2":"Connect with Our Team","paragraph":"We welcome business inquiries, partnership opportunities, and general communication through our contact channels.","primaryCta":{"label":"Call Now","href":"tel:+97444440085"},"secondaryCta":{"label":"Email Us","href":"mailto:info@nmj-group.qa"}}$json$);
END $$;

-- ----- Divisions ------------------------------------------------------
DELETE FROM "Division" WHERE "slug" IN (
    'sapphire-plaza-hotel','steak-town','dania-real-estate','al-anaqh',
    'al-emara','dania-maids','nexit-global','five-nodes-ai'
);

INSERT INTO "Division" ("id","slug","name","intro","website","phone","email","whatsapp","address","hours","socials","sortOrder") VALUES
(gen_random_uuid(),'sapphire-plaza-hotel','Sapphire Plaza Hotel Doha',
 'A 4-star hotel in Doha offering rooms, restaurants, banquet halls, gym, and meeting facilities.',
 'https://sapphire-hotels.com/','+974 4033 7000','info@sapphire-hotels.com','+974 5002 0385',
 '19 Al Reem Street, Al Rayyan Road, Doha, Qatar, PO BOX 8113',
 $json${"all":"24/7"}$json$,
 $json${"facebook":"https://www.facebook.com/SapphirePlazaHotel/","instagram":"https://www.instagram.com/sapphireplazahotel/","tiktok":"https://www.tiktok.com/@sapphirehoteldoha","x":"https://x.com/SapphirePlaza","linkedin":"https://www.linkedin.com/company/sapphire-hotels","youtube":"https://www.youtube.com/@Sapphirehotels"}$json$,
 1),

(gen_random_uuid(),'steak-town','Steak Town',
 'A premium steakhouse brand offering quality steaks and a modern dining experience in Doha.',
 'https://steaktown.qa/','+974 4033 7003','info@steaktown.qa','+974 3008 2849',
 '19 Al Reem Street, Al Rayyan Road, Doha, Qatar, PO BOX 8113',
 $json${"mon":"5 PM–2 AM","tue":"5 PM–2 AM","wed":"5 PM–2 AM","thu":"5 PM–2 AM","fri":"5 PM–2 AM","sat":"5 PM–2 AM","sun":"5 PM–2 AM"}$json$,
 $json${"facebook":"https://www.facebook.com/steaktowndoha/","instagram":"https://www.instagram.com/steaktown.qa/","tiktok":"https://www.tiktok.com/@steaktown.qa","linkedin":"https://www.linkedin.com/company/steak-town"}$json$,
 2),

(gen_random_uuid(),'dania-real-estate','Dania Real Estate',
 'Property leasing, sales, investment advisory, and tenant relations support in Doha, Qatar.',
 NULL,'+974 3326 0393','info@dania-realestate.com',NULL,
 '3rd Floor, Al Muftah Plaza Building, Al Rayyan Road, Doha, Qatar',
 NULL,
 $json${"facebook":"https://facebook.com/DaniaRealEstate.qa","instagram":"https://instagram.com/daniarealestate"}$json$,
 3),

(gen_random_uuid(),'al-anaqh','Al Anaqh Events & Wedding Planning',
 'Wedding planning and professional event services for private and corporate occasions in Doha.',
 'https://alanaka.qa/','+974 7442 1778','info@alanaka.qa','+974 3999 7915',
 '19 Al Reem Street, Al Rayyan Road, Doha, Qatar, PO BOX 8113',
 $json${"mon":"11 AM–11 PM","tue":"11 AM–11 PM","wed":"11 AM–11 PM","thu":"11 AM–11 PM","fri":"1–11 PM","sat":"11 AM–11 PM","sun":"11 AM–11 PM"}$json$,
 $json${"facebook":"https://www.facebook.com/AlAnaqh.QA","instagram":"https://www.instagram.com/alanaqh.qa","tiktok":"https://www.tiktok.com/@alanaqh_doha"}$json$,
 4),

(gen_random_uuid(),'al-emara','Al Emara Al Islamiya Trading & Contracting',
 'General contracting, interior works, and MEP services supporting practical development needs in Qatar.',
 'https://alemara.qa/','+974 7722 5551','info@alemara.qa',NULL,
 'Al Reem Street, Al Muftah Plaza 3rd Floor, Doha, Qatar',
 NULL,
 $json${"facebook":"https://www.facebook.com/people/Al-Emara-Al-Islamiya-Trading-Contracting/61586371103597/","instagram":"https://www.instagram.com/p/DTs5TCsjKB_/","linkedin":"https://www.linkedin.com/company/al-emara-al-islamiya-trading-contracting/","x":"https://x.com/QatarAic1991"}$json$,
 5),

(gen_random_uuid(),'dania-maids','Dania Maids',
 'Residential and office cleaning, deep cleaning, and hospitality support services in Doha, Qatar.',
 'https://dania-maids.com/','+974 4444 0086','info@dania-maids.com','+974 3333 7410',
 '3rd Floor, Al Muftah Plaza, Al Reem St, Doha, Qatar',
 $json${"satToThu":"7:00 AM – 11:30 PM","fri":"Closed (AI booking 24/7)"}$json$,
 $json${"facebook":"https://www.facebook.com/Dania.Maids.Cleaning/","instagram":"https://www.instagram.com/dania_maids/","x":"https://x.com/DaniaMaids","youtube":"https://www.youtube.com/@Dania_Maids","pinterest":"https://www.pinterest.com/dania_maids/","linkedin":"https://www.linkedin.com/company/dania-maids-cleaning/"}$json$,
 6),

(gen_random_uuid(),'nexit-global','NexIT Global',
 'Digital data management, software services, document systems, and workflow solutions for business operations.',
 'https://nexitglobal.com/','+974 4444 0085','info@nexitglobal.com','+974 7749 7737',
 '3rd Floor, Al Muftah Plaza, Al Rayyan Road, Doha, Qatar',
 NULL,
 $json${"facebook":"https://www.facebook.com/nexitglobalqatar/","instagram":"https://www.instagram.com/nexitglobal/","linkedin":"https://www.linkedin.com/in/nexit-global-b59b64237/","x":"https://x.com/NexitGlobal"}$json$,
 7),

(gen_random_uuid(),'five-nodes-ai','Five Nodes AI',
 'AI systems engineering, workflow automation, AI communication systems, and intelligent business support in Doha, Qatar.',
 'https://fivenodes.ai/','+974 4444 0085','info@fivenodes.ai','+974 3001 0105',
 '3rd Floor, Al Muftah Plaza, Al Reem St, Doha, Qatar',
 NULL,
 $json${"facebook":"https://www.facebook.com/profile.php?id=61582372894863","instagram":"https://www.instagram.com/five_nodes_ai/","linkedin":"https://www.linkedin.com/company/five-nodes-ltd","x":"https://x.com/five_nodes_ai","tiktok":"https://www.tiktok.com/@five_nodes_ai"}$json$,
 8);

-- ----- Verify ---------------------------------------------------------
-- After Run, you should see 4 pages and 8 divisions:
SELECT
    (SELECT COUNT(*) FROM "Page") AS pages,
    (SELECT COUNT(*) FROM "Section") AS sections,
    (SELECT COUNT(*) FROM "Division") AS divisions,
    (SELECT COUNT(*) FROM "User") AS users;
