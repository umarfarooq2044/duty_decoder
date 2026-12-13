interface LayoutProps {
    children: React.ReactNode;
}

// Metadata for calculation pages lives in page.tsx (single source of truth,
// including the quality-gate index/noindex decision).
export default function CalculateLayout({ children }: LayoutProps) {
    return <>{children}</>;
}
