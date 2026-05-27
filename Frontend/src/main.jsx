import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import SellerContext from './SellerContext.jsx'
import SearchContext from './SearchContext.jsx'
import CartContext from './CartContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
  <BrowserRouter>

    {/* <SellerContext> */}
    <SearchContext>
    <SellerContext>
    <CartContext>

     <App />
     
    </CartContext>
    </SellerContext>
    </SearchContext>
    {/* </SellerContext> */}
    
    </BrowserRouter>
  </StrictMode>,
)
