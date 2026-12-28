import { notFound } from "next/navigation";
import { COUNTRIES, COUNTRY_BY_ID } from "@/data/countries";
import { CountryView } from "./view";

export const generateStaticParams = () => COUNTRIES.map((c) => ({ id: c.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!COUNTRY_BY_ID.has(id)) notFound();
  return <CountryView id={id} />;
}
