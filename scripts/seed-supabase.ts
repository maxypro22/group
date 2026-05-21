/**
 * Idempotent Supabase seed — admin user, 4 pages with sections, 8 divisions.
 *
 * Usage:  npm run db:seed
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY from .env.local.
 * Re-running deletes existing Section rows for each seeded page before
 * re-inserting, so editing this file and re-running gives a clean state.
 */
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Tiny .env.local parser so tsx can run without dotenv as a dep.
function loadEnv(path: string) {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return;
  }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}
loadEnv(join(process.cwd(), ".env.local"));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}
const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const newId = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

type SectionSeed = { type: string; data: Record<string, unknown> };

const pages: Array<{
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  sections: SectionSeed[];
}> = [
  {
    slug: "home",
    title: "Home",
    seoTitle: "NMJ Group | Diversified Business Group in Doha, Qatar",
    metaDescription:
      "NMJ Group is a diversified business group in Doha, Qatar, operating across Hospitality, Real Estate, Construction, Services, IT technology, and AI solutions.",
    canonicalUrl: "https://www.nmj-group.qa/",
    sections: [
      {
        type: "hero",
        data: {
          variant: "home",
          h1: "NMJ Group: Delivering Excellence Across Diversified Industries",
          paragraph:
            "A diversified business group based in Doha, Qatar, providing integrated solutions across Hospitality, Real Estate, Construction, Events, Services, Technology, and AI.",
          primaryCta: { label: "Explore Our Divisions", href: "/divisions/" },
          secondaryCta: { label: "Get in Touch", href: "/contact/" },
        },
      },
      {
        type: "snapshot",
        data: {
          h2: "A Legacy of Quality and Operational Excellence",
          cards: [
            { title: "Headquarters", body: "Doha, Qatar", icon: "building" },
            {
              title: "Core Sectors",
              body: "Hospitality, Real Estate, Construction, Events, Services, Technology, and AI",
              icon: "layers",
            },
            { title: "Business Units", body: "8 Specialized Divisions", icon: "network" },
          ],
        },
      },
      {
        type: "core-identity",
        data: {
          h2: "Our Strategic Foundation",
          boxes: [
            { title: "Vision", body: "To be a leading diversified group in Qatar and the region." },
            { title: "Mission", body: "To deliver high-quality services and innovative solutions across our business sectors." },
            { title: "Core Values", body: "Integrity, Excellence, Customer Focus, Innovation, and Teamwork." },
          ],
        },
      },
      {
        type: "divisions-summary",
        data: {
          h2: "Our Business Divisions",
          intro:
            "NMJ Group operates across multiple divisions, each serving a distinct sector while contributing to one shared standard of quality, service, and growth.",
          cards: [
            { title: "Hospitality Division", body: "Hotels and restaurant operations focused on guest experience and service quality." },
            { title: "Real Estate Division", body: "Property leasing, sales, and practical real estate support for modern residential and business needs." },
            { title: "Construction Division", body: "Contracting, fit-out works, and technical project delivery for commercial and residential needs." },
            { title: "Events Division", body: "Wedding planning, corporate events, and social celebrations with structured execution." },
            { title: "Services Division", body: "Residential, office, and hospitality support services delivered with dependable daily operations." },
            { title: "Technology Division", body: "Software systems and digital solutions that improve workflow and business efficiency." },
            { title: "AI Division", body: "Intelligent automation and AI-driven systems for communication, workflow, and operations." },
          ],
          cta: { label: "View All Divisions", href: "/divisions/" },
        },
      },
      {
        type: "leadership-preview",
        data: {
          h2: "Driven by Experienced Leadership",
          text: "NMJ Group continues to grow through disciplined leadership, strategic direction, and a strong focus on long-term value creation across all divisions.",
          bullets: [
            "Strategic Growth & Innovation",
            "Integrated Business Solutions",
            "Operational Accountability",
            "Commitment to Value Creation",
          ],
          cta: { label: "Read More About Us", href: "/about/" },
        },
      },
      {
        type: "future-expansion",
        data: {
          h2: "Future Expansion Strategy",
          cards: [
            { title: "Hospitality Expansion" },
            { title: "Real Estate Development" },
            { title: "Construction and Events Growth" },
            { title: "Technology and AI Integration" },
          ],
        },
      },
      {
        type: "cta-band",
        data: {
          h2: "Connect with NMJ Group",
          paragraph:
            "For business inquiries, partnerships, or general information, contact our team in Doha, Qatar.",
          primaryCta: { label: "Contact Us", href: "/contact/" },
          secondaryCta: { label: "Email Us", href: "mailto:info@nmj-group.qa" },
        },
      },
    ],
  },
  {
    slug: "about",
    title: "About",
    seoTitle: "About NMJ Group | Diversified Business Group in Doha, Qatar",
    metaDescription:
      "Learn about NMJ Group, a diversified business group in Doha, Qatar, operating across Hospitality, Real Estate, Construction, Events, Services, Technology, and AI.",
    canonicalUrl: "https://www.nmj-group.qa/about/",
    sections: [
      {
        type: "hero",
        data: {
          variant: "sub",
          h1: "About NMJ Group",
          paragraph:
            "NMJ Group is a diversified business group based in Doha, Qatar, with operations across hospitality, real estate, construction, events, services, technology, and AI.",
          primaryCta: { label: "Contact Our Team", href: "/contact/" },
        },
      },
      {
        type: "about-text",
        data: {
          h2: "A Diversified Group Built for Modern Business",
          paragraphs: [
            "NMJ Group brings together a portfolio of specialized divisions serving both individual and corporate needs across multiple industries in Qatar.",
            "Our businesses span hospitality, dining, real estate, contracting, cleaning services, software, and AI-driven solutions, allowing us to operate across sectors while maintaining a clear standard of quality, reliability, and service.",
            "At NMJ Group, we focus on long-term value, customer trust, and sustainable growth through a connected business structure and a shared commitment to excellence.",
          ],
        },
      },
      {
        type: "what-drives-us",
        data: {
          h2: "What Drives Us",
          mission:
            "To deliver exceptional services across hospitality, real estate, contracting, technology, AI, and lifestyle sectors through quality, innovation, and reliability.",
          vision:
            "To be a leading diversified group in Qatar, recognized for excellence, innovation, and trust across all our sectors.",
          values: [
            "Excellence",
            "Integrity",
            "Customer Focus",
            "Innovation",
            "Collaboration",
            "Reliability",
            "Sustainability",
          ],
        },
      },
      {
        type: "what-we-offer",
        data: {
          h2: "What We Offer",
          cards: [
            { title: "Hotels & Restaurants", body: "We deliver hospitality and dining experiences through Sapphire Plaza Hotel and Steak Town Restaurant." },
            { title: "Event Planning", body: "Al Anaqh Events & Wedding Planning provides tailored event solutions with creativity, precision, and smooth execution." },
            { title: "Construction & Real Estate", body: "Through Al Emara Al Islamiya Trading & Contracting and Dania Real Estate, we provide practical property, contracting, and development support." },
            { title: "Cleaning Services", body: "Dania Maids offers residential and commercial cleaning solutions with a focus on quality, hygiene, and dependable service." },
            { title: "IT & AI Solutions", body: "NexIT Global and Five Nodes AI support business innovation through software, digital systems, automation, and AI-powered operational solutions." },
          ],
        },
      },
      {
        type: "leadership-message",
        data: {
          h2: "Message from Leadership",
          paragraphs: [
            "At NMJ Group, our journey reflects ambition, resilience, and a clear purpose to create lasting value in Qatar.",
            "Each division within our group is built on a commitment to quality, trust, and meaningful service for our clients, partners, and community.",
            "As we continue to grow, we remain focused on progress, responsibility, innovation, and long-term impact across every sector we serve.",
          ],
        },
      },
      {
        type: "cta-band",
        data: {
          h2: "Get in Touch with NMJ Group",
          paragraph:
            "For business inquiries, partnerships, or general information, contact NMJ Group in Doha, Qatar.",
          phone: "+974 44440085",
          email: "info@nmj-group.qa",
          primaryCta: { label: "Contact Us", href: "/contact/" },
          secondaryCta: { label: "View All Divisions", href: "/divisions/" },
        },
      },
    ],
  },
  {
    slug: "divisions",
    title: "Divisions",
    seoTitle:
      "NMJ Group Divisions | Hospitality, Real Estate, Construction, Events, Technology & AI",
    metaDescription:
      "Explore the business divisions of NMJ Group in Doha, Qatar, including hospitality, real estate, construction, events, services, technology, and AI solutions.",
    canonicalUrl: "https://www.nmj-group.qa/divisions/",
    sections: [
      {
        type: "hero",
        data: {
          variant: "sub",
          h1: "NMJ Group Divisions",
          paragraph:
            "Integrated business solutions across hospitality, real estate, construction, events, services, technology, and AI in Doha, Qatar.",
          primaryCta: { label: "Contact Us", href: "/contact/" },
        },
      },
      {
        type: "divisions-intro",
        data: {
          h2: "A Diversified Business Structure",
          paragraph:
            "NMJ Group operates across multiple divisions, each serving a distinct sector while contributing to one shared standard of quality, operational excellence, and long-term growth in Qatar.",
        },
      },
      {
        type: "division-block",
        data: {
          h2: "Hospitality Division",
          intro:
            "Hotels and restaurant operations focused on guest experience, service standards, and quality hospitality delivery in Doha.",
          brands: [
            { name: "Sapphire Plaza Hotel", body: "A 4-star hotel in Doha offering rooms, restaurants, banquet halls, gym, and meeting facilities.", href: "https://sapphire-hotels.com/" },
            { name: "Steak Town", body: "A premium steakhouse brand offering quality steaks and a modern dining experience in Doha.", href: "https://steaktown.qa/" },
          ],
        },
      },
      {
        type: "division-block",
        data: {
          h2: "Real Estate Division",
          intro: "Property leasing, sales, and real estate services designed to support modern residential and business needs.",
          brands: [
            { name: "Dania Real Estate", body: "Property leasing, sales, investment advisory, and tenant relations support in Doha, Qatar.", href: "/contact/" },
          ],
        },
      },
      {
        type: "division-block",
        data: {
          h2: "Construction Division",
          intro: "Commercial and residential construction support with a focus on contracting, fit-out works, and project delivery.",
          brands: [
            { name: "Al Emara Al Islamiya Trading & Contracting", body: "General contracting, interior works, and MEP services supporting practical development needs in Qatar.", href: "https://alemara.qa/" },
          ],
        },
      },
      {
        type: "division-block",
        data: {
          h2: "Events Division",
          intro: "Wedding planning, corporate events, and social celebrations delivered with creativity, coordination, and structured execution.",
          brands: [
            { name: "Al Anaqh Events & Wedding Planning", body: "Wedding planning and professional event services for private and corporate occasions in Doha.", href: "https://alanaka.qa/" },
          ],
        },
      },
      {
        type: "division-block",
        data: {
          h2: "Services Division",
          intro: "Domestic and commercial support services delivered with trained teams, high standards, and dependable day-to-day service.",
          brands: [
            { name: "Dania Maids", body: "Residential and office cleaning, deep cleaning, and hospitality support services in Doha, Qatar.", href: "https://dania-maids.com/" },
          ],
        },
      },
      {
        type: "division-block",
        data: {
          h2: "Technology Division",
          intro: "Digital transformation, software systems, and business technology solutions that improve workflow, control, and operational efficiency.",
          brands: [
            { name: "NexIT Global", body: "Digital data management, software services, document systems, and workflow solutions for business operations.", href: "https://nexitglobal.com/" },
          ],
        },
      },
      {
        type: "division-block",
        data: {
          h2: "AI Division",
          intro: "Advanced AI and automation solutions built to support communication, workflow, analytics, and intelligent business operations.",
          brands: [
            { name: "Five Nodes AI", body: "AI systems engineering, workflow automation, AI communication systems, and intelligent business support in Doha, Qatar.", href: "https://fivenodes.ai/" },
          ],
        },
      },
      {
        type: "future-expansion",
        data: {
          h2: "Future Expansion Strategy",
          cards: [
            { title: "Hospitality Expansion" },
            { title: "Real Estate Development" },
            { title: "Growth in Construction and Events" },
            { title: "Technology and AI Integration" },
          ],
        },
      },
      {
        type: "cta-band",
        data: {
          h2: "Connect with NMJ Group",
          paragraph:
            "For division-related inquiries, partnerships, or general business information, contact NMJ Group in Doha, Qatar.",
          phone: "+974 44440085",
          email: "info@nmj-group.qa",
          primaryCta: { label: "Inquire Now", href: "/contact/" },
          secondaryCta: { label: "Email Us", href: "mailto:info@nmj-group.qa" },
        },
      },
    ],
  },
  {
    slug: "contact",
    title: "Contact",
    seoTitle: "Contact NMJ Group | Business Inquiries in Doha, Qatar",
    metaDescription:
      "Get in touch with NMJ Group in Doha, Qatar for business inquiries, partnerships, or general information by phone, email, or office location.",
    canonicalUrl: "https://www.nmj-group.qa/contact/",
    sections: [
      {
        type: "hero",
        data: {
          variant: "sub",
          h1: "Contact NMJ Group",
          paragraph:
            "For business inquiries, partnerships, or general information, get in touch with NMJ Group in Doha, Qatar.",
        },
      },
      {
        type: "contact-info",
        data: {
          h2: "Get in Touch",
          cards: [
            { title: "Location", value: "Doha, Qatar", href: "https://maps.app.goo.gl/NuSF7L8Y9TWVDGW17", icon: "map-pin" },
            { title: "Phone", value: "+974 44440085", href: "tel:+97444440085", icon: "phone" },
            { title: "Email", value: "info@nmj-group.qa", href: "mailto:info@nmj-group.qa", icon: "mail" },
            { title: "LinkedIn", value: "NMJ Group on LinkedIn", href: "https://www.linkedin.com/company/nmj-qatar", icon: "linkedin" },
          ],
        },
      },
      {
        type: "contact-form",
        data: {
          h2: "Send Us a Message",
          intro: "Share your inquiry with our team and we will get back to you as soon as possible.",
          submitLabel: "Send Message",
          successMessage: "Thanks — we received your message and will be in touch soon.",
        },
      },
      {
        type: "map",
        data: {
          h2: "Our Location",
          paragraph: "NMJ Group is based in Doha, Qatar. Visit our office location or view us on Google Maps.",
          embedUrl: "https://www.google.com/maps?q=Al+Muftah+Plaza+Doha+Qatar&output=embed",
          captionLabel: "View NMJ Group on Google Maps & See Reviews",
          captionHref: "https://maps.app.goo.gl/NuSF7L8Y9TWVDGW17",
        },
      },
      {
        type: "cta-band",
        data: {
          h2: "Connect with Our Team",
          paragraph:
            "We welcome business inquiries, partnership opportunities, and general communication through our contact channels.",
          primaryCta: { label: "Call Now", href: "tel:+97444440085" },
          secondaryCta: { label: "Email Us", href: "mailto:info@nmj-group.qa" },
        },
      },
    ],
  },
];

const divisions = [
  {
    slug: "sapphire-plaza-hotel",
    name: "Sapphire Plaza Hotel Doha",
    intro:
      "A 4-star hotel in Doha offering rooms, restaurants, banquet halls, gym, and meeting facilities.",
    website: "https://sapphire-hotels.com/",
    phone: "+974 4033 7000",
    email: "info@sapphire-hotels.com",
    whatsapp: "+974 5002 0385",
    address: "19 Al Reem Street, Al Rayyan Road, Doha, Qatar, PO BOX 8113",
    hours: JSON.stringify({ all: "24/7" }),
    socials: JSON.stringify({
      facebook: "https://www.facebook.com/SapphirePlazaHotel/",
      instagram: "https://www.instagram.com/sapphireplazahotel/",
      tiktok: "https://www.tiktok.com/@sapphirehoteldoha",
      x: "https://x.com/SapphirePlaza",
      linkedin: "https://www.linkedin.com/company/sapphire-hotels",
      youtube: "https://www.youtube.com/@Sapphirehotels",
    }),
    sortOrder: 1,
  },
  {
    slug: "steak-town",
    name: "Steak Town",
    intro:
      "A premium steakhouse brand offering quality steaks and a modern dining experience in Doha.",
    website: "https://steaktown.qa/",
    phone: "+974 4033 7003",
    email: "info@steaktown.qa",
    whatsapp: "+974 3008 2849",
    address: "19 Al Reem Street, Al Rayyan Road, Doha, Qatar, PO BOX 8113",
    hours: JSON.stringify({
      mon: "5 PM–2 AM",
      tue: "5 PM–2 AM",
      wed: "5 PM–2 AM",
      thu: "5 PM–2 AM",
      fri: "5 PM–2 AM",
      sat: "5 PM–2 AM",
      sun: "5 PM–2 AM",
    }),
    socials: JSON.stringify({
      facebook: "https://www.facebook.com/steaktowndoha/",
      instagram: "https://www.instagram.com/steaktown.qa/",
      tiktok: "https://www.tiktok.com/@steaktown.qa",
      linkedin: "https://www.linkedin.com/company/steak-town",
    }),
    sortOrder: 2,
  },
  {
    slug: "dania-real-estate",
    name: "Dania Real Estate",
    intro:
      "Property leasing, sales, investment advisory, and tenant relations support in Doha, Qatar.",
    website: null,
    phone: "+974 3326 0393",
    email: "info@dania-realestate.com",
    address: "3rd Floor, Al Muftah Plaza Building, Al Rayyan Road, Doha, Qatar",
    socials: JSON.stringify({
      facebook: "https://facebook.com/DaniaRealEstate.qa",
      instagram: "https://instagram.com/daniarealestate",
    }),
    sortOrder: 3,
  },
  {
    slug: "al-anaqh",
    name: "Al Anaqh Events & Wedding Planning",
    intro:
      "Wedding planning and professional event services for private and corporate occasions in Doha.",
    website: "https://alanaka.qa/",
    phone: "+974 7442 1778",
    email: "info@alanaka.qa",
    whatsapp: "+974 3999 7915",
    address: "19 Al Reem Street, Al Rayyan Road, Doha, Qatar, PO BOX 8113",
    hours: JSON.stringify({
      mon: "11 AM–11 PM",
      tue: "11 AM–11 PM",
      wed: "11 AM–11 PM",
      thu: "11 AM–11 PM",
      fri: "1–11 PM",
      sat: "11 AM–11 PM",
      sun: "11 AM–11 PM",
    }),
    socials: JSON.stringify({
      facebook: "https://www.facebook.com/AlAnaqh.QA",
      instagram: "https://www.instagram.com/alanaqh.qa",
      tiktok: "https://www.tiktok.com/@alanaqh_doha",
    }),
    sortOrder: 4,
  },
  {
    slug: "al-emara",
    name: "Al Emara Al Islamiya Trading & Contracting",
    intro:
      "General contracting, interior works, and MEP services supporting practical development needs in Qatar.",
    website: "https://alemara.qa/",
    phone: "+974 7722 5551",
    email: "info@alemara.qa",
    address: "Al Reem Street, Al Muftah Plaza 3rd Floor, Doha, Qatar",
    socials: JSON.stringify({
      facebook:
        "https://www.facebook.com/people/Al-Emara-Al-Islamiya-Trading-Contracting/61586371103597/",
      instagram: "https://www.instagram.com/p/DTs5TCsjKB_/",
      linkedin: "https://www.linkedin.com/company/al-emara-al-islamiya-trading-contracting/",
      x: "https://x.com/QatarAic1991",
    }),
    sortOrder: 5,
  },
  {
    slug: "dania-maids",
    name: "Dania Maids",
    intro:
      "Residential and office cleaning, deep cleaning, and hospitality support services in Doha, Qatar.",
    website: "https://dania-maids.com/",
    phone: "+974 4444 0086",
    email: "info@dania-maids.com",
    whatsapp: "+974 3333 7410",
    address: "3rd Floor, Al Muftah Plaza, Al Reem St, Doha, Qatar",
    hours: JSON.stringify({
      satToThu: "7:00 AM – 11:30 PM",
      fri: "Closed (AI booking 24/7)",
    }),
    socials: JSON.stringify({
      facebook: "https://www.facebook.com/Dania.Maids.Cleaning/",
      instagram: "https://www.instagram.com/dania_maids/",
      x: "https://x.com/DaniaMaids",
      youtube: "https://www.youtube.com/@Dania_Maids",
      pinterest: "https://www.pinterest.com/dania_maids/",
      linkedin: "https://www.linkedin.com/company/dania-maids-cleaning/",
    }),
    sortOrder: 6,
  },
  {
    slug: "nexit-global",
    name: "NexIT Global",
    intro:
      "Digital data management, software services, document systems, and workflow solutions for business operations.",
    website: "https://nexitglobal.com/",
    phone: "+974 4444 0085",
    email: "info@nexitglobal.com",
    whatsapp: "+974 7749 7737",
    address: "3rd Floor, Al Muftah Plaza, Al Rayyan Road, Doha, Qatar",
    socials: JSON.stringify({
      facebook: "https://www.facebook.com/nexitglobalqatar/",
      instagram: "https://www.instagram.com/nexitglobal/",
      linkedin: "https://www.linkedin.com/in/nexit-global-b59b64237/",
      x: "https://x.com/NexitGlobal",
    }),
    sortOrder: 7,
  },
  {
    slug: "five-nodes-ai",
    name: "Five Nodes AI",
    intro:
      "AI systems engineering, workflow automation, AI communication systems, and intelligent business support in Doha, Qatar.",
    website: "https://fivenodes.ai/",
    phone: "+974 4444 0085",
    email: "info@fivenodes.ai",
    whatsapp: "+974 3001 0105",
    address: "3rd Floor, Al Muftah Plaza, Al Reem St, Doha, Qatar",
    socials: JSON.stringify({
      facebook: "https://www.facebook.com/profile.php?id=61582372894863",
      instagram: "https://www.instagram.com/five_nodes_ai/",
      linkedin: "https://www.linkedin.com/company/five-nodes-ltd",
      x: "https://x.com/five_nodes_ai",
      tiktok: "https://www.tiktok.com/@five_nodes_ai",
    }),
    sortOrder: 8,
  },
];

function die(label: string, error: unknown): never {
  console.error(`[seed] ${label}:`, error);
  process.exit(1);
}

async function main() {
  // Admin user — upsert by email.
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@nmj-group.qa";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe!Now-2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const { data: existingUser, error: userFindErr } = await supabase
    .from("User")
    .select("id")
    .eq("email", adminEmail)
    .maybeSingle();
  if (userFindErr) die("user lookup", userFindErr);

  if (existingUser) {
    const { error } = await supabase
      .from("User")
      .update({ passwordHash, role: "admin" })
      .eq("id", (existingUser as { id: string }).id);
    if (error) die("user update", error);
  } else {
    const { error } = await supabase.from("User").insert({
      id: newId(),
      email: adminEmail,
      passwordHash,
      role: "admin",
    });
    if (error) die("user insert", error);
  }
  console.log(`✓ Admin user: ${adminEmail}`);

  // Pages + sections — wipe sections, then re-insert. Page row stays so
  // existing PageRevision and AuditLog rows don't get cascade-deleted.
  for (const p of pages) {
    const { data: existing, error: findErr } = await supabase
      .from("Page")
      .select("id")
      .eq("slug", p.slug)
      .maybeSingle();
    if (findErr) die(`page find ${p.slug}`, findErr);

    let pageId: string;
    if (existing) {
      pageId = (existing as { id: string }).id;
      const { error: pageUpd } = await supabase
        .from("Page")
        .update({
          title: p.title,
          seoTitle: p.seoTitle,
          metaDescription: p.metaDescription,
          canonicalUrl: p.canonicalUrl,
          updatedAt: nowIso(),
        })
        .eq("id", pageId);
      if (pageUpd) die(`page update ${p.slug}`, pageUpd);

      const { error: secDel } = await supabase
        .from("Section")
        .delete()
        .eq("pageId", pageId);
      if (secDel) die(`section delete ${p.slug}`, secDel);
    } else {
      pageId = newId();
      const { error: pageIns } = await supabase.from("Page").insert({
        id: pageId,
        slug: p.slug,
        title: p.title,
        seoTitle: p.seoTitle,
        metaDescription: p.metaDescription,
        canonicalUrl: p.canonicalUrl,
        updatedAt: nowIso(),
      });
      if (pageIns) die(`page insert ${p.slug}`, pageIns);
    }

    const sectionRows = p.sections.map((s, i) => ({
      id: newId(),
      pageId,
      type: s.type,
      sortOrder: i,
      data: JSON.stringify(s.data),
      updatedAt: nowIso(),
    }));
    if (sectionRows.length) {
      const { error: secIns } = await supabase.from("Section").insert(sectionRows);
      if (secIns) die(`section insert ${p.slug}`, secIns);
    }
    console.log(`✓ Page: ${p.slug} (${p.sections.length} sections)`);
  }

  // Divisions — upsert by slug.
  for (const d of divisions) {
    const { data: existing, error: findErr } = await supabase
      .from("Division")
      .select("id")
      .eq("slug", d.slug)
      .maybeSingle();
    if (findErr) die(`division find ${d.slug}`, findErr);

    const payload = { ...d, updatedAt: nowIso() };
    if (existing) {
      const { error } = await supabase
        .from("Division")
        .update(payload)
        .eq("id", (existing as { id: string }).id);
      if (error) die(`division update ${d.slug}`, error);
    } else {
      const { error } = await supabase
        .from("Division")
        .insert({ id: newId(), ...payload });
      if (error) die(`division insert ${d.slug}`, error);
    }
  }
  console.log(`✓ Divisions: ${divisions.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
