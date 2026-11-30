export async function POST(request) {
  const { id, promo } = await request.json();
  const valid = id === '1234667123' && promo === 'ZEL55';

  return Response.json(
    { valid },
    { status: valid ? 200 : 401, headers: { 'Cache-Control': 'no-store' } },
  );
}
