import { redirect } from "next/navigation";
import { loadCompanyConfig } from "@/lib/company-config-loader";

interface Props {
  params: Promise<{ companyId: string }>;
}

/** Redirect company root → first enabled module */
export default async function CompanyHomePage({ params }: Props) {
  const { companyId } = await params;
  const config = loadCompanyConfig(companyId);
  const firstModule = config.modules[0];

  if (!firstModule) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-gray-400">No modules configured for this company.</p>
      </div>
    );
  }

  redirect(`/${companyId}/${firstModule.id}`);
}
