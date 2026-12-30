import React from 'react'
import { renderToPipeableStream } from 'react-dom/server'
import { PassThrough } from 'node:stream'
import { MemoryRouter } from 'react-router'
import App from './App'

export function renderPath(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const output = new PassThrough()
    let html = ''
    let renderError: unknown
    output.on('data', chunk => { html += chunk.toString() })
    output.on('error', reject)
    output.on('end', () => renderError ? reject(renderError) : resolve(html))
    const stream = renderToPipeableStream(
      React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(App)),
      {
        onAllReady: () => stream.pipe(output),
        onShellError: reject,
        onError: error => { renderError = error },
      },
    )
  })
}
