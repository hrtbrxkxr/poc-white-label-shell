import { getCompanyConfig, isValidCompany } from "@platform/configs";
import type { CompanyConfig } from "@platform/configs";

/**
 * Returns company config for the given companyId.
 * In server components this reads directly from the static registry.
 * A future enhancement could fetch from a remote config API for
 * runtime-editable module lists without redeployment.
 */
export function loadCompanyConfig(companyId: string): CompanyConfig {
  if (!isValidCompany(companyId)) {
    throw new Error(`Unknown company: "${companyId}"`);
  }
  // Non-null asserted: isValidCompany guarantees existence
  return getCompanyConfig(companyId)!;
}

export function getEnabledModuleIds(config: CompanyConfig): string[] {
  return config.modules.map((m) => m.id);
}
