import axios from 'axios'

import { commonApps, urlAppList, isBusy, retryDelay } from 'formula_one'

// The one pending retry, so that there is never more than one waiting
let retryTimer = null
// Increases on every call, so that a late answer to an older request (for
// example one sent before the user logged in) is ignored
let latestRequest = 0

/**
 * Load the list of apps. If the server is busy or unreachable (no response,
 * 429 or 5xx), keep whatever list is already shown and try again after a
 * growing, randomised delay: about 2 s, 4 s, 8 s and so on, at most 60 s.
 * Any other failure is final and shows an empty list, as before.
 *
 * @param {number} attempt - How many retries came before this one
 */
export const setAppList = (attempt = 0) => {
  return (dispatch, getState) => {
    clearTimeout(retryTimer)
    const request = ++latestRequest
    axios
      .get(urlAppList())
      .then(res => {
        if (request !== latestRequest) {
          return
        }
        dispatch({
          type: 'SET_APPLIST',
          payload: {
            isLoaded: true,
            errored: false,
            data: commonApps(res.data)
          }
        })
      })
      .catch(err => {
        if (request !== latestRequest) {
          return
        }
        if (isBusy(err)) {
          // Keep a list that already loaded; mark a first load as errored so
          // that the page can say the server is busy
          if (!getState().appList.isLoaded) {
            dispatch({
              type: 'SET_APPLIST',
              payload: {
                isLoaded: false,
                errored: true,
                data: []
              }
            })
          }
          retryTimer = setTimeout(
            () => dispatch(setAppList(attempt + 1)),
            retryDelay(attempt)
          )
          return
        }
        dispatch({
          type: 'SET_APPLIST',
          payload: {
            isLoaded: true,
            errored: true,
            data: []
          }
        })
      })
  }
}
