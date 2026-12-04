import React from 'react'
import { Route, Switch } from 'react-router-dom'
import { isMobile, isBrowser } from 'react-device-detect'

import Sidebar from 'core/common/src/components/primary-sidebar'
import { AppHeader, AppFooter, AppMain, Loading } from 'formula_one'
import configs from 'core/src/configs/configs.json'
import { lazyComponent } from 'core/common/src/utils/lazy'

import main from 'formula_one/src/css/app.css'

export class OmniportFrame extends React.PureComponent {
  render () {
    const creators = [
      {
        name: 'Dhruv Bhanushali',
        role: 'Backend developer',
        link: 'https://dhruvkb.github.io/'
      },
      {
        name: 'Praduman Goyal',
        role: 'Frontend developer',
        link: 'https://pradumangoyal.github.io'
      }
    ]
    return (
      <React.Fragment>
        <div styleName='main.app'>
          <AppHeader userDropdown dummy={{}} />
          {isMobile && <Sidebar />}
          <AppMain>
            <div styleName='main.app-main'>
              {isBrowser && <Sidebar />}
              <Switch>
                {configs.services.map((service, index) => {
                  return (
                    <Route
                      key={index}
                      path={service.baseUrl}
                      component={lazyComponent(
                        `services/${service.source}`,
                        () => import(`services/${service.source}`)
                      )}
                    />
                  )
                })}
              </Switch>
            </div>
          </AppMain>
          <AppFooter creators={creators} />
        </div>
      </React.Fragment>
    )
  }
}
