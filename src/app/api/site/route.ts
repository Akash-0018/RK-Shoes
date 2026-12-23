import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { CelebrationPoster, SiteAnnouncement } from "@/types/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getSql();

    await sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        key VARCHAR(64) PRIMARY KEY,
        value TEXT NOT NULL DEFAULT '',
        enabled BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS celebration_posters (
        id SERIAL PRIMARY KEY,
        image_url TEXT NOT NULL,
        public_id TEXT NOT NULL,
        title VARCHAR(160) NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    const settingRows = (await sql`
      SELECT value, enabled
      FROM site_settings
      WHERE key = 'announcement'
      LIMIT 1
    `) as { value: string; enabled: boolean }[];

    const announcement: SiteAnnouncement =
      settingRows.length > 0
        ? { text: settingRows[0].value, enabled: Boolean(settingRows[0].enabled) }
        : { text: "", enabled: false };

    const posterRows = (await sql`
      SELECT id, image_url, public_id, title, created_at
      FROM celebration_posters
      ORDER BY created_at DESC, id DESC
    `) as {
      id: number;
      image_url: string;
      public_id: string;
      title: string;
      created_at: string;
    }[];

    const posters: CelebrationPoster[] = posterRows.map((p) => ({
      id: p.id,
      imageUrl: p.image_url,
      publicId: p.public_id,
      title: p.title || "",
      createdAt: p.created_at,
    }));

    return NextResponse.json(
      { ok: true, announcement, posters },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    // Graceful empty fallback so public pages never break if DB is briefly unreachable
    return NextResponse.json({
      ok: false,
      announcement: { text: "", enabled: false },
      posters: [],
      error: err instanceof Error ? err.message : "Failed to load site data",
    });
  }
}
