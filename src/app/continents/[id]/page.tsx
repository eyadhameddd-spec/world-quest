import { notFound } from "next/navigation";
import { CONTINENTS, type ContinentId } from "@/types";
import { ContinentView } from "./view";

export const generateStaticParams = () => CONTINENTS.map((id) => ({ id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!CONTINENTS.includes(id as ContinentId)) notFound();
  return <ContinentView id={id as ContinentId} />;
}
