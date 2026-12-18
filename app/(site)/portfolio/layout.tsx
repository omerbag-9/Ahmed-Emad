import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Work',
  description:
    'Every project photographed by Ahmed Emad: architecture, interiors, hospitality, and workspaces. Open a project to see all of its photographs.',
  openGraph: {
    title: 'Work | Ahmed Emad Photographs',
    description: 'Architectural photography by Ahmed Emad, project by project.',
  },
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
