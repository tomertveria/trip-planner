import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch { /* route handler — ignore */ }
          },
        },
      }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error("Auth error:", authError);
      return NextResponse.json({ error: "לא מחובר — נסה להתחבר מחדש" }, { status: 401 });
    }

    const body = await request.json();
    const { tripData, formData } = body;

    const { data, error } = await supabase
      .from("trips")
      .insert({
        user_id: user.id,
        destination: formData.destination,
        budget: formData.budget,
        days: formData.days,
        start_date: formData.startDate || null,
        end_date: formData.endDate || null,
        num_travelers: formData.numTravelers,
        traveler_type: formData.travelerType,
        age_range: formData.ageRange,
        interests: formData.interests,
        is_public: true,
        trip_data: tripData,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase insert error:", JSON.stringify(error));
      return NextResponse.json(
        { error: `שגיאת DB: ${error.message} (קוד: ${error.code})` },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: data.id });
  } catch (error) {
    console.error("Save trip unexpected error:", error);
    return NextResponse.json({ error: "שגיאה לא צפויה בשמירה" }, { status: 500 });
  }
}
