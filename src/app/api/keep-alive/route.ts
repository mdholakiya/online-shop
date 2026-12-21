import { createPublicClient } from "@/lib/supabase/public";

// Called once a day by Vercel Cron (see vercel.json) so Supabase
// sees activity and doesn't pause the free-tier project.
export async function GET(request: Request) {
  // 1) Only allow Vercel Cron to call this.
  //    Vercel sends "Authorization: Bearer <CRON_SECRET>" automatically.
  //    Reading the header also makes this route run fresh on every call.
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  // 2) A tiny real query: read the id of one product.
  const supabase = createPublicClient();
  const { error } = await supabase.from("products").select("id").limit(1);

  if (error) {
    console.error("Keep-alive failed:", error.message); // shows in Vercel logs
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true, at: new Date().toISOString() });
}
