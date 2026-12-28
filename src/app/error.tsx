"use client";
import { useApp } from "@/hooks/useApp";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useApp();
  return (
    <div role="alert" className="card mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-bold">{t("err.title")}</h1>
      <button className="btn btn-primary mt-4" onClick={reset}>{t("err.retry")}</button>
    </div>
  );
}
