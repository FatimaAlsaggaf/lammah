type Incoming = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
};
type Outgoing = {
  status: (code: number) => Outgoing;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
};

export function vercelHandler(
  path: string,
  execute: (request: Request) => Promise<Response>,
): (req: Incoming, res: Outgoing) => Promise<void> {
  return async (req, res) => {
    try {
      const method = req.method ?? 'GET';
      const body = req.body === undefined
        ? undefined
        : typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const request = new Request('https://lammah.local' + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        ...(method !== 'GET' && method !== 'HEAD' && body !== undefined
          ? { body }
          : {}),
      });
      const response = await execute(request);
      res.status(response.status);
      response.headers.forEach((value, name) => res.setHeader(name, value));
      res.end(await response.text());
    } catch (error) {
      console.error('[Lammah Vercel API Adapter]', error instanceof Error ? error.message : error);
      res.status(500);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({error:'تعذر تشغيل خدمة لمّاح. يرجى المحاولة مرة أخرى.'}));
    }
  };
}
