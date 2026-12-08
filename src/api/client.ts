
const TIMEOUT_MS = 5000;

export class NetworkError extends Error{}

export async function request(url: string, init: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try{
        const response = await fetch(url, {...init, signal: controller.signal});
        if(!response.ok){
            throw new NetworkError(`HTTP ${response.status} for ${url}`)
        }
        return response;
    } finally {
        clearTimeout(timer);
    }
}