import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const EMPTY_CUSTOMER = { name: "", phone: "", email: "" };
export type Customer = typeof EMPTY_CUSTOMER;

const FIELDS: { key: keyof Customer; label: string; type: string; placeholder: string; autoComplete: string }[] = [
  { key: "name", label: "Nome Completo", type: "text", placeholder: "Seu nome", autoComplete: "name" },
  { key: "phone", label: "Telefone", type: "tel", placeholder: "(11) 99999-9999", autoComplete: "tel" },
  { key: "email", label: "E-mail", type: "email", placeholder: "seu@email.com", autoComplete: "email" },
];

interface CustomerFieldsProps {
  customer: Customer;
  onChange: (customer: Customer) => void;
}

/** Os três dados que a API exige para salvar a solicitação. */
const CustomerFields = ({ customer, onChange }: CustomerFieldsProps) => (
  <>
  {FIELDS.map(({ key, label, ...input }) => (
    <div key={key} className="space-y-2">
      <Label htmlFor={`customer-${key}`}>{label} *</Label>
      <Input
        id={`customer-${key}`}
        {...input}
        required
        value={customer[key]}
        onChange={(event) => onChange({ ...customer, [key]: event.target.value })}
      />
    </div>
  ))}
  </>
);

export default CustomerFields;
