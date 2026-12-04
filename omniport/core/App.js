import React, { Component, Suspense } from 'react'
import {
  Switch,
  Route,
  BrowserRouter as Router,
  Redirect
} from 'react-router-dom'
import { connect } from 'react-redux'
import { SemanticToastContainer } from 'react-semantic-toasts'

import { Loading, NoMatch, ServerBusy } from 'formula_one'
import { setAppList } from 'core/common/src/actions/appList'
import { lazyComponent } from 'core/common/src/utils/lazy'

import primarySidebarConfig from 'core/src/configs/primarySidebarConfigs.json'
import configs from 'core/src/configs/configs.json'

import { OmniportFrame } from './common/src/components/omniport-frame.js'

/*
 This is the entry point for Omniport
*/

class App extends Component {
  componentDidMount () {
    this.props.setAppList()
  }

  componentDidUpdate (prevProps) {
    /* Update appList when authentication changes.
       Do not reload it here when it has errored: that re-requested it on
       every update, an endless loop when the server is failing. Retrying
       after a busy server is done, with growing delays, in setAppList.
    */
    if (this.props.isAuthenticated !== prevProps.isAuthenticated) {
      this.props.setAppList()
    }
  }

  render () {
    const { appList, history } = this.props
    return (
      <Suspense fallback={Loading}>
        {/* Container for toast notifications */}
        <SemanticToastContainer />

        <Router history={history}>
          <Switch>
            {/* Root route to redirect to the service with the highest priority
            in the sidebar */}
            <Route
              exact
              path='/'
              render={props => (
                <Redirect
                  to={
                    primarySidebarConfig.services[0]
                      ? primarySidebarConfig.services[0].path
                      : '/404'
                  }
                />
              )}
            />

            {/* Route to serve the services whose config.json does contain
            the object primarySidebar in the Omniport frame */}
            <Route
              path={configs.services
                .filter(service => {
                  return service.primarySidebar
                })
                .map(service => {
                  return service.baseUrl
                })}
              component={OmniportFrame}
            />

            {/* Route to serve the services whose config.json does not contain
            the object primarySidebar  */}
            {configs.services
              .filter(service => {
                return !service.primarySidebar
              })
              .map((service, index) => {
                return (
                  <Route
                    path={service.baseUrl}
                    key={index}
                    component={lazyComponent(
                      `services/${service.source}`,
                      () => import(`services/${service.source}`)
                    )}
                  />
                )
              })}

            {/* Route to serve public face of an app if exists */}
            {configs.apps
              .filter(app => {
                return app.public
              })
              .map((app, index) => {
                return (
                  <Route
                    path={`/public${app.public.baseUrl}`}
                    key={index}
                    component={lazyComponent(
                      `apps/${app.public.source}`,
                      () => import(`apps/${app.public.source}`)
                    )}
                  />
                )
              })}

            {/* Route to serve apps */}
            {appList && appList.isLoaded && (
              <Switch>
                {appList.data.map((app, index) => {
                  return (
                    <Route
                      path={app.baseUrl}
                      key={index}
                      component={lazyComponent(
                        `apps/${app.source}`,
                        () => import(`apps/${app.source}`)
                      )}
                    />
                  )
                })}

                {/* Default 404 page */}
                <Route component={NoMatch} />
              </Switch>
            )}

            {/* The app list could not load because the server is busy;
            setAppList keeps retrying in the background */}
            {appList && !appList.isLoaded && appList.errored && (
              <Route component={ServerBusy} />
            )}
          </Switch>
        </Router>
      </Suspense>
    )
  }
}

const mapStateToProps = state => {
  return {
    appList: state.appList,
    isAuthenticated: state.user.isAuthenticated
  }
}

export default connect(
  mapStateToProps,
  { setAppList }
)(App)
