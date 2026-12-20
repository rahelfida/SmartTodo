import LabelView from "@/components/labels/LabelView";

export default async function LabelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LabelView key={id} id={id} />;
}