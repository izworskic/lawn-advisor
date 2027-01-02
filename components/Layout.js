import figures from "../data/lawn-figures.json";
import Link from "next/link";
import Head from "next/head";
import ToolNetworkLinks from "./ToolNetworkLinks";

const CURRENT_YEAR = new Date().getFullYear();

export default function Layout({ children, title, description, canonical, picture, xCard, preview = "https://lawn.chrisizworski.com/og-image.jpg" }) {
  const teaching = figures[canonical];
  if (teaching) {
    preview = teaching.url;
    picture = teaching;
  }
  const pageTitle = title ? `${title} | Perfect Lawn Advisor` : "Perfect Lawn Advisor: Hyperlocal Lawn Care by ZIP Code";
  const writtenDescription = description || "Regional lawn care guidance by ZIP code, with city climate and turf references where available. Verify actual lawn conditions.";

  const creditedTitle = pageTitle.includes("Chris Izworski") ? pageTitle : `${pageTitle} | Chris Izworski`;
  const pageDesc = writtenDescription.includes("Chris Izworski") ? writtenDescription : `${writtenDescription} By Chris Izworski.`;

  return (
    <>
      <Head>
        <title>{creditedTitle}</title>
        <meta name="author" content="Chris Izworski" />
        <meta name="creator" content="Chris Izworski" />
        <meta name="description" content={pageDesc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#7ab648" />
        <link rel="canonical" href={canonical || "https://lawn.chrisizworski.com"} />
        <link rel="author" href="https://chrisizworski.com/chris-izworski/" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192.png" />

        <meta property="og:title" content={creditedTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical || "https://lawn.chrisizworski.com"} />
        {teaching && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context":"https://schema.org", "@type":"WebPage", "@id":canonical+"#webpage", url:canonical,
          name: creditedTitle, author: {"@id":"https://chrisizworski.com/#person"},
          primaryImageOfPage: {"@type":"ImageObject","@id":teaching.url,contentUrl:teaching.url,
            encodingFormat:"image/png", height:teaching.height, width:teaching.width, name:teaching.alt,
            caption:teaching.caption, creditText:"Perfect Lawn Advisor"}
        }) }} />}
        <meta property="og:image" content={preview} />
        {picture && <meta property="og:image:width" content={String(picture.width)} />}
        {picture && <meta property="og:image:height" content={String(picture.height)} />}
        {picture && <meta property="og:image:alt" content={picture.alt} />}
        <meta name="twitter:image:alt" content={xCard?.alt || "A green garden in summer. Page by Chris Izworski."} />
        {picture && <meta name="robots" content="max-image-preview:large" />}
        <meta name="twitter:image" content={xCard?.url || "https://chrisizworski.com/assets/x-cards/personalized-lawn-care-plan-by-address-43fd19ba-chris-izworski.jpg"} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={creditedTitle} />
        <meta name="twitter:description" content={pageDesc} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Perfect Lawn Advisor",
              url: "https://lawn.chrisizworski.com",
              author: {
                "@type": "Person",
                "@id": "https://chrisizworski.com/#person",
                name: "Chris Izworski",
                url: "https://chrisizworski.com/",
              },
              publisher: { "@id": "https://chrisizworski.com/#person" },
              description: pageDesc,
            }),
          }}
        />

        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8222782620788075"
          crossOrigin="anonymous"
        />
      </Head>

      <nav className="nav">
        <Link href="/" className="nav-logo">
          🌿 Perfect Lawn Advisor
        </Link>
        <ul className="nav-links">
          <li><Link href="/">Address Tool</Link></li>
          <li><Link href="/articles">Articles</Link></li>
          <li><Link href="/shop">Shop</Link></li>
          <li><Link href="/lawn-guide">City Guides</Link></li>
          <li><Link href="/about">About</Link></li>
        </ul>
      </nav>

      <main>{children}
        {teaching && (
          <figure data-lawn-figure="" style={{maxWidth:760, margin:"1.75rem auto", padding:"0 1rem", color:"#173e35"}}>
            <a href={teaching.url}><img src={teaching.url} width={teaching.width} height={teaching.height}
              alt={teaching.alt} loading="lazy" decoding="async" style={{display:"block",maxWidth:"100%",height:"auto"}} /></a>
            <figcaption style={{background:"#f8f8ef",padding:"0 1rem 1rem",lineHeight:1.5,fontSize:"1rem"}}>
              {teaching.caption} <small>Perfect Lawn Advisor · By <a style={{color:"#154c40",textDecoration:"underline"}}
                href="https://chrisizworski.com/chris-izworski/">Chris Izworski</a></small>
            </figcaption>
          </figure>
        )}
      </main>
      <ToolNetworkLinks />

      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>🌿 Perfect Lawn Advisor</h3>
            <p>
              Regional lawn care guidance using ZIP locality, available city references and turfgrass science.
              Research and methodology by{" "}
              <a href="https://chrisizworski.com/chris-izworski/" style={{ color: "var(--green-bright)" }}>
                Chris Izworski
              </a>
              , Bay City outdoorsman and gardener behind{" "}
              <a href="https://freighterviewfarms.com" style={{ color: "var(--green-bright)" }}>Freighter View Farms</a>
              , a garden blog on the shores of Saginaw Bay.
              Cross-referenced with MSU Extension, USDA zone data, and NRCS soil surveys.
            </p>
            <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href="https://chrisizworski.com/chris-izworski/" style={{ fontSize: 12, color: "var(--green-bright)" }}>chrisizworski.com</a>
              <a href="https://michigantroutreport.com" style={{ fontSize: 12, color: "rgba(197,232,160,0.6)" }}>Michigan Trout Report</a>
              <a href="https://michiganbirdingreport.com" style={{ fontSize: 12, color: "rgba(197,232,160,0.6)" }}>Michigan Birding Report</a>
              <a href="https://greatlakeslevels.org" style={{ fontSize: 12, color: "rgba(197,232,160,0.6)" }}>Great Lakes Lake Levels</a>
              <a href="https://freighterviewfarms.com" style={{ fontSize: 12, color: "rgba(197,232,160,0.6)" }}>Freighter View Farms</a>
              <a href="https://www.youtube.com/@izworskic" style={{ fontSize: 12, color: "rgba(197,232,160,0.6)" }}>YouTube</a>
            </div>
          </div>
          <div>
            <h4>Michigan Zones</h4>
            <ul>
              <li><Link href="/lawn-guide/michigan">All Michigan Cities</Link></li>
              <li><Link href="/lawn-guide/michigan#zone-6b">Zone 6b: South</Link></li>
              <li><Link href="/lawn-guide/michigan#zone-6a">Zone 6a: Central</Link></li>
              <li><Link href="/lawn-guide/michigan#zone-5b">Zone 5b: North</Link></li>
              <li><Link href="/lawn-guide/michigan#zone-5a">Zone 5a: UP</Link></li>
            </ul>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              <li><Link href="/">Address Tool</Link></li>
              <li><Link href="/articles">Articles</Link></li>
              <li><Link href="/shop">Product Shop</Link></li>
              <li><Link href="/lawn-guide">City Guides</Link></li>
              <li><Link href="/about">About Chris Izworski</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {CURRENT_YEAR} Perfect Lawn Advisor · Chris Izworski · Bay City, Michigan</span>
          <span>Amazon links support this free resource · <a href="/privacy" style={{ color: "inherit" }}>Privacy</a></span>
        </div>
      </footer>
    </>
  );
}
