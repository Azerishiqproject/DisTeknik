import http from 'node:http'
import { readFile } from 'node:fs/promises'
import endpoint from './api/ledger.js'
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
])
export function createDevServer(api = endpoint) {
  return http.createServer(async (req, res) => {
    try {
      if (req.url === '/api/ledger') {
        let body = ''
        req.setEncoding('utf8')
        for await (const part of req) {
          body += part
          if (body.length > 4500000) throw Error()
        }
        req.body = body ? JSON.parse(body) : undefined
        return await api(req, res)
      }
      const asset = assets.get(req.url)
      if (!asset) {
        res.writeHead(404)
        return res.end()
      }
      res.setHeader('Content-Type', asset[1] + '; charset=utf-8')
      res.end(await readFile('dist/' + asset[0]))
    } catch {
      res.writeHead(400)
      res.end()
    }
  })
}
if (import.meta.main)
  createDevServer().listen(4173, '127.0.0.1', () =>
    console.log('http://127.0.0.1:4173'),
  )
