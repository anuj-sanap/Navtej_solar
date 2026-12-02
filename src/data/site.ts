export const site = {
  name: "Navtej Solartech Energy",
  shortName: "Navtej",
  tagline: "Powering Nashik with Clean, Reliable Solar Energy",
  phone: "+919403277273",
  email: "hello@navtejsolartech.in",
  logo: "/navtej-logo.jpeg",
  // TODO: Set the public Google reviews URL before showing a reviews link.
  googleReviewsUrl: "",
} as const;

// Items displayed directly on the top navbar
export const navItems = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

// Tools available from the menu drawer
export const menuBarItems = [
  {
    href: "/calculator",
    label: "Solar Calculator",
    subtitle: "Estimate system size & monthly savings",
  },

] as const;

export const primaryCta = {
  href: "/contact",
  label: "Get Free Quote",
} as const;
