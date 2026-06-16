import { redirect } from "next/navigation";
import { getAllCompanyIds } from "@platform/configs";

/**
 * Root redirect: in a real deployment, you'd detect company from
 * the subdomain (req.headers.host) via middleware.
 * For dev convenience, we redirect to company-a.
 */
export default function RootPage() {
  const companies = getAllCompanyIds();
  const first = companies[0];
  if (!first) return <p>No companies configured.</p>;
  redirect(`/${first}`);
}
