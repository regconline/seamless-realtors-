import PropertyForm from "@/components/admin/PropertyForm";
import { requireUser } from "@/lib/auth";
export default async function NewProperty({ searchParams }: { searchParams: { error?: string } }) {
  await requireUser();
  return (<div><h1 className="text-4xl">Add property</h1>
    {searchParams.error && <p className="mt-4 bg-red-50 p-3 text-sm text-red-700">Please complete all required fields.</p>}
    <div className="mt-8"><PropertyForm canDelete={false} /></div></div>);
}
