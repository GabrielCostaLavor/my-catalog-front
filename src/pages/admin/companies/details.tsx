import { useParams } from "react-router-dom";
import CompanyDetailsContent from "@/domains/dashboard/admin/companies/components/company-details-content";

export default function CompanyDetails() {
  const { companyId } = useParams();
  return <CompanyDetailsContent companyId={Number(companyId)} />;
}
