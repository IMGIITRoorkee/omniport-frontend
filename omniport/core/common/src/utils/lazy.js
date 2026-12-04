import React from 'react'

// One lazy component per module, created once and reused on every render.
// Calling React.lazy inside render makes a new component type each time, so
// React unmounts and remounts the whole page whenever the parent re-renders.
const cache = {}

/**
 * Return the lazy component for a module, creating it on first use.
 *
 * @param {string} key - A name unique to the module, e.g. 'services/auth'
 * @param {function} loader - Returns the dynamic import(); it must stay an
 * inline import() at the call site so that webpack can find the modules
 * @returns {object} The React.lazy component
 */
export const lazyComponent = (key, loader) => {
  if (!cache[key]) {
    cache[key] = React.lazy(loader)
  }
  return cache[key]
}
