import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const root = process.cwd()
const port = Number(process.env.WORDTRAIL_PORT || 4173)
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname)
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
  const candidate = normalize(join(root, relative))

  if (!candidate.startsWith(normalize(root))) {
    response.writeHead(403).end('Forbidden')
    return
  }

  try {
    if (!(await stat(candidate)).isFile()) throw new Error('Not a file')
    response.writeHead(200, {
      'Content-Type': types[extname(candidate)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    response.end(await readFile(candidate))
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('Not found')
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`WordTrail is running at http://127.0.0.1:${port}`)
})
