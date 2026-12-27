import { useBrand } from "../../shared/use-brand";

/** Logo da empresa ou, sem ela, o nome. */
const Brand = () => {
  const { name, logoUrl } = useBrand();
  return logoUrl ? (
    <img src={logoUrl} alt={name} className="h-10 max-w-[160px] object-contain" />
  ) : (
    <span className="flex items-center gap-2">
      <span className="h-8 w-8 shrink-0 rounded-2xl bg-primary" aria-hidden />
      <span className="text-xl font-bold text-foreground">{name}</span>
    </span>
  );
};

export default Brand;
