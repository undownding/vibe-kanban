import type { ReactNode } from "react";

export const metadata = {
  title: "Vibe Kanban",
  description: "A JIRA-style kanban system",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
