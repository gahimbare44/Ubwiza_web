import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import 'bootstrap/dist/css/bootstrap.min.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';

import store from "./store"
// import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
          <React.StrictMode>
                    <Provider store={store}>
                              <BrowserRouter>
                                        <App />
                              </BrowserRouter>
                    </Provider>
          </React.StrictMode>,
)


