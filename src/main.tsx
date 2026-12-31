import { render } from 'solid-js/web'

import { App } from './App'
import { must } from './lib/must'
import './styles.css'

render(() => <App />, must(document.querySelector('#root'), 'the root element'))
