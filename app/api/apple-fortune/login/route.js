export async function POST(request) {
  const { id, promo } = await request.json();
  const normalizedId = typeof id === 'string' ? id.trim() : '';
  const normalizedPromo = typeof promo === 'string' ? promo.trim() : '';
  const valid = /^\d{1,10}$/.test(normalizedId) && normalizedPromo === 'ZEL55';

  return Response.json(
    { valid },
    { status: valid ? 200 : 401, headers: { 'Cache-Control': 'no-store' } },
  );
}
