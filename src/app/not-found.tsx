"use client";
import { Empty } from "@/components/ui";
import { useApp } from "@/hooks/useApp";

export default function NotFound() {
  const { t } = useApp();
  return <Empty text={t("err.notFound")} href="/" action={t("nav.home")} />;
}
