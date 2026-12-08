import { getBusiness } from "@/features/business/api";
import { Contact } from "@/features/business/components/Contact";
import { Valley } from "@/features/business/components/Valley";

// ISR: rendered on the server and regenerated every 5 minutes (same as the
// API read in getBusiness). It has to be a number literal.
export const revalidate = 300;

export default async function Home() {
  const business = await getBusiness();

  return (
    <main className="flex-1">
      <Valley name={business.name} description={business.description} />
      <Contact business={business} />
    </main>
  );
}
