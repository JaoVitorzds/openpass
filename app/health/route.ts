import { pool } from "../../server/db";
export async function GET() {
  try {
    await pool.query("SELECT 1 FROM installation");
    return Response.json({ ok: true });
  } catch {
    return new Response(null, { status: 503 });
  }
}
