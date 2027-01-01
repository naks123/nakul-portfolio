import Link from "next/link";
import Container from "@/components/Container";
import Layer from "@/components/scene/Layer";
import SocialLinks from "@/components/SocialLinks";
import { navigation } from "@/content/navigation";
import { profile } from "@/content/profile";

// Quieter than links in the text: a row of eight underlines would not be.
const quiet =
  "text-ink-muted underline-offset-4 transition-colors duration-(--duration-hover) hover:text-ink hover:underline pointer-coarse:inline-block pointer-coarse:py-2.5";

export default function Footer() {
  return (
    <footer className="site-footer on-sky on-grass relative bg-bg text-label print:hidden">
      {/* The grass along the road, unless the page already ends in the landscape. */}
      <div className="footer-grass" aria-hidden="true">
        <Layer name="verge" tiled />
      </div>
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6">
          <Link href="/" className={quiet}>
            © {profile.name}
          </Link>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-5">
              {/* As in the header, the name is the link home. */}
              {navigation.filter((item) => item.href !== "/").map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={quiet}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <SocialLinks linkClassName={quiet} />
        </div>
      </Container>
    </footer>
  );
}
