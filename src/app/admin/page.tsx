import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata = {
  title: "Admin Console | Zenexis Bloom",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
