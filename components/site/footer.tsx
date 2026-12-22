import Link from "next/link";
import { Newsletter } from "./client";
import { Mark } from "./sections";

const COMPANY = [["About", "/company/about"], ["Careers", "/company/careers"], ["Partnerships", "/partnerships"], ["FAQ", "/faq"], ["Newsroom", "/company/newsroom"], ["Events", "/company/events"], ["Domain Coverage", "/domain-coverage"], ["Cookie policy", "/cookie-policy"], ["Privacy policy", "/privacy-policy"], ["Terms of use", "/terms-of-use"]];

export function Footer({ tagline, cta }: { tagline: string[]; cta: string }) {
  return (
    <footer className="ftr">
      <div className="ftr-grid">
        <div className="ftr-left">
          <p className="tag">{tagline.map((l) => <span key={l}><Mark s={l} /></span>)}</p>
          <Link href="/contact" className="b b-line">{cta}</Link>
          <p><b>Get CaseSpotter&rsquo;s latest insights and<br />product updates right to your inbox.</b></p>
          <Newsletter />
        </div>
        <div className="ftr-col">
          <Link className="h" href="/law-firms">Law Firms</Link>
          <Link href="/predictive-underwriting">Underwriting</Link>
          <Link href="/platform">Platform</Link>
          <Link href="/solutions">Solutions</Link>
          <Link href="/case-origination">Case Origination</Link>
          <Link className="h" href="/insurance">Insurance</Link>
          <Link href="/compliance">Compliance</Link>
          <Link className="h" href="/research">Research</Link>
          <Link className="h" href="/pricing">Pricing</Link>
        </div>
        <div className="ftr-col">
          <Link className="h" href="/company/about">Company</Link>
          {COMPANY.map(([l, h]) => <Link key={h} href={h}>{l}</Link>)}
        </div>
      </div>
      <div className="giant" aria-hidden="true">CaseSpotter</div>
      <p className="legal">© {new Date().getFullYear()} CaseSpotter. All rights reserved.</p>
    </footer>
  );
}
