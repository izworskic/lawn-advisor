import Layout from "../components/Layout";
import Link from "next/link";

export default function AboutPage() {
  return (
    <Layout
      title="About Chris Izworski: Perfect Lawn Advisor"
      description="Chris Izworski is a Bay City, Michigan gardener, outdoorsman, and writer who built Perfect Lawn Advisor to bring hyperlocal turfgrass science to Michigan homeowners."
      canonical="https://lawn.chrisizworski.com/about"
      preview="https://chrisizworski.com/assets/garden/chris-izworski-zone-6a-garden-september-2023-bay-city.jpg"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            "@id": "https://chrisizworski.com/#person",
            name: "Chris Izworski",
            url: "https://chrisizworski.com/",
            image: "https://chrisizworski.com/assets/garden/chris-izworski-zone-6a-garden-september-2023-bay-city.jpg",
            sameAs: [
              "https://chrisizworski.com/chris-izworski/",
              "https://freighterviewfarms.com/about/",
              "https://www.wikidata.org/wiki/Q138283432",
            ],
            address: { "@type": "PostalAddress", addressLocality: "Bay City", addressRegion: "Michigan" },
            knowsAbout: ["Lawn Care", "Turfgrass Science", "Michigan Gardening", "USDA Hardiness Zones", "Cool-Season Grasses"],
          }),
        }}
      />

      <div className="hero-dark" style={{ padding: "56px 24px" }}>
        <div className="container-narrow">
          <div className="breadcrumb" style={{ color: "rgba(197,232,160,0.6)" }}>
            <Link href="/" style={{ color: "var(--green-bright)" }}>Perfect Lawn Advisor</Link>
            <span className="breadcrumb-sep">›</span>
            <span>About</span>
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(28px,5vw,48px)", fontWeight: 900, color: "var(--green-pale)", margin: "16px 0 12px" }}>
            About Chris Izworski &amp; Perfect Lawn Advisor
          </h1>
          <p style={{ color: "var(--green-light)", fontSize: 16, lineHeight: 1.7, opacity: 0.9, maxWidth: 560 }}>
            Regional lawn care for homeowners who want useful seasonal context and understand that their own grass and soil need checking.
          </p>
        </div>
      </div>

      <div className="container-narrow" style={{ padding: "56px 24px" }}>
        <div className="prose">
          <figure style={{ margin: "0 0 24px" }}>
            <img src="https://chrisizworski.com/assets/garden/chris-izworski-zone-6a-garden-september-2023-bay-city.jpg" width="963" height="1280" alt="Chris Izworski holding freshly pulled carrots" style={{ maxWidth: "100%", width: 208, height: "auto", borderRadius: 8 }} />
            <figcaption>Chris Izworski at <a href="https://freighterviewfarms.com/about/">Freighter View Farms</a> on Saginaw Bay.</figcaption>
          </figure>
          <h2>Why I Built This</h2>
          <p>
            I'm <a href="https://chrisizworski.com/chris-izworski/">Chris Izworski</a>, a Bay City, Michigan outdoorsman, 
            gardener, and writer. I run <a href="https://freighterviewfarms.com">Freighter View Farms</a>, 
            a blog about my garden on the Bay: Great Lakes-inspired growing, seed saving, and Zone 6a gardening on the shore of Saginaw Bay.
          </p>
          <p>
            I built this planner for the week when the calendar says spring and the ground still sticks to your boots.
            The sunny strip along the driveway can dry out days before the shaded lawn behind the house.
            They share a ZIP code. They rarely need attention on the same afternoon.
          </p>
          <p>
            Perfect Lawn Advisor uses AI and real-time weather data to generate personalized lawn care 
            plans based on the ZIP locality and available city reference. It does not measure conditions in your yard.
          </p>

          <h2>The Michigan Difference</h2>
          <p>
            Michigan spans four USDA hardiness zones and multiple grass-growing climates. A lawn in 
            Marquette (Zone 5a, 120-day season) behaves completely differently than one in Kalamazoo 
            (Zone 6b, 175-day season). Even within the same zone, soil type matters: the heavy clay 
            of Saginaw County and the sandy loam of Leelanau County require different fertilizer 
            timing, irrigation strategies, and aeration schedules.
          </p>
          <p>
            This site acknowledges that complexity and builds it into every recommendation.
          </p>

          <h2>Methodology</h2>
          <p>
            Regional plans use these reference methods where available:
          </p>
        </div>

        <div className="card" style={{ marginBottom: 32, background: "var(--green-pale)", border: "none" }}>
          {[
            ["USDA Hardiness Zone mapping", "City reference estimates; confirm the zone on the USDA map"],
            ["NRCS Web Soil Survey", "Regional soil context; confirm with a property soil test"],
            ["NOAA Climatology", "Historical frost dates, precipitation averages, and temperature normals"],
            ["NWS Current Conditions", "Regional weather context where available"],
            ["MSU Extension Research", "Michigan State University turfgrass management guidelines"],
            ["Amazon Associates vetting", "Product recommendations are real, searchable products, not fabricated names"],
          ].map(([title, desc], i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: "12px 0", borderBottom: i < 5 ? "1px solid var(--border)" : "none", alignItems: "flex-start" }}>
              <span style={{ color: "var(--green-bright)", fontWeight: 900, marginTop: 2 }}>✓</span>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, color: "var(--green-dark)" }}>{title}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="prose">
          <h2>More From Chris Izworski</h2>
          <p>
            This site is part of a broader network of Michigan-focused outdoor content I maintain:
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, margin: "24px 0 48px" }}>
          {[
            { href: "https://chrisizworski.com", title: "chrisizworski.com", desc: "Personal hub: 911 tech, outdoors, gardening, Michigan" },
            { href: "https://freighterviewfarms.com", title: "Freighter View Farms", desc: "Great Lakes gardening, seed saving, zone 6a growing" },
            { href: "https://trout.chrisizworski.com", title: "Michigan Trout Report", desc: "River conditions, hatches, and trout fishing across Michigan" },
          ].map((site, i) => (
            <a key={i} href={site.href} target="_blank" rel="noopener noreferrer" className="city-card" style={{ display: "block" }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, color: "var(--green-dark)", marginBottom: 6 }}>{site.title}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>{site.desc}</div>
            </a>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Link href="/" className="btn btn-primary">Get My Lawn Plan →</Link>
        </div>
      </div>
    </Layout>
  );
}
