/** All customer-facing copy lives here, not in components. */
export const content = {
  siteTitle: "Greenwich Bank loans",
  tooltip: {
    why: (figure: string) => `Why is this ${figure}?`,
    missingExplanation: "<Amount> needs an explanation: pass the API parts or explanation string.",
  },
  toBeBuilt: {
    label: "To be built",
    title: (ids: string[], name: string) => `${ids.join(", ")} ${name}: to be built`,
    body: "This screen is built in a later slice.",
  },
  shell: {
    skip: "Skip to main content",
    logoToHome: "Greenwich, go to Home",
    logoToHomepage: "Greenwich, go to the homepage",
    navMain: "Main",
    navMobile: "Mobile",
    home: "Home",
    loans: "Loans",
    profile: "Profile",
    settings: "Settings",
    help: "Help",
    logOut: "Log out",
    logIn: "Log in",
    accountMenu: "Account menu",
    // The visible initials must be in the accessible name (WCAG 2.5.3).
    accountMenuFor: (initials: string) => `${initials}, account menu`,
    notifications: (unread: number) => (unread > 0 ? `Notifications, ${unread} unread` : "Notifications"),
  },
  profile: { meta: (account: string, phone: string) => `Account ${account} · Phone ${phone}` },
};
