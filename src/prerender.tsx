import React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import App from './App'

export function renderPath(path: string) {
  return renderToString(
    React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(App)),
  )
}
