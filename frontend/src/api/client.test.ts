import { ApiError, request } from './client';
import { simularApi } from '../test/utils';

describe('request', () => {
  it('envía JSON y token Bearer', async () => {
    const fetchMock = simularApi({ 'POST /x': { body: { ok: true } } });
    const r = await request<{ ok: boolean }>('/x', { method: 'POST', body: { a: 1 }, token: 'tk' });
    expect(r).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/x');
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json', Authorization: 'Bearer tk' });
    expect(init.body).toBe('{"a":1}');
  });

  it('une los mensajes de validación de Nest', async () => {
    simularApi({ 'GET /x': { status: 400, body: { message: ['a mal', 'b mal'] } } });
    await expect(request('/x')).rejects.toMatchObject({ status: 400, message: 'a mal. b mal' });
  });

  it('usa el mensaje de texto del backend', async () => {
    simularApi({ 'GET /x': { status: 401, body: { message: 'Credenciales inválidas' } } });
    await expect(request('/x')).rejects.toThrow('Credenciales inválidas');
  });

  it('traduce el límite de peticiones (429)', async () => {
    simularApi({ 'GET /x': { status: 429, body: { message: 'ThrottlerException' } } });
    await expect(request('/x')).rejects.toThrow(/Demasiados intentos/);
  });

  it('usa un mensaje genérico si el cuerpo no es JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>', { status: 502 })));
    await expect(request('/x')).rejects.toThrow('Error 502');
  });

  it('informa si no hay conexión', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('fail'))));
    const err = await request('/x').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 0, message: 'No se pudo conectar con el servidor' });
  });

  it('devuelve null con respuesta vacía', async () => {
    simularApi({ 'DELETE /x': { status: 200 } });
    expect(await request('/x', { method: 'DELETE' })).toBeNull();
  });
});
