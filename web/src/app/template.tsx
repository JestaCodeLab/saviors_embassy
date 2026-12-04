// Re-mounts on each navigation, which replays the page fade.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page">{children}</div>;
}
