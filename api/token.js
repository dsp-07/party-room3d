import { createHttpClient } from '@ably/pubsub-server';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('Method not allowed');
  }
  const { room, id } = req.query;
  if (![room, id].every(x => typeof x === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(x))) {
    return res.status(400).send('Invalid room or guest ID');
  }
  const key = process.env.ABLY_API_KEY?.trim();
  if (!key) return res.status(503).send('Set ABLY_API_KEY in Vercel');
  try {
    // This signs a device TokenRequest locally. The secret never leaves the server.
    const client = createHttpClient({ key });
    const request = await client.auth.createTokenRequest({
      clientId: id,
      capability: { ['party:' + room]: ['publish', 'subscribe'] }
    });
    return res.status(200).json(request);
  } catch (error) {
    // Never log credentials or signed tokens.
    console.error('Ably token signing failed', error?.code ?? 'unknown');
    return res.status(500).send('Ably token signing failed; check the server API key');
  }
}
