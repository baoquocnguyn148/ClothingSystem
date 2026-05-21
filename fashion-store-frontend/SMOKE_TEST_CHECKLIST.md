# Frontend Smoke Test Checklist

## Auth
- [ ] `/login` loads with no console/runtime error
- [ ] Login success stores `accessToken` + `refreshToken`
- [ ] Access protected `/account` redirects to `/login` when unauthenticated
- [ ] Authenticated user can access `/account`
- [ ] `/register` can submit and redirect to `/login`

## Storefront
- [ ] `/` renders hero + featured products
- [ ] `/products` loads list + search/filter
- [ ] `/products/[id]` loads detail
- [ ] Add product to cart from list/detail
- [ ] `/cart` updates quantity/remove correctly
- [ ] `/checkout` creates order via API and redirects to `/checkout/result`
- [ ] `/wishlist` loads and remove works

## Account
- [ ] `/account/orders` loads order list from API
- [ ] `/account/orders/[id]` loads detail
- [ ] `/account/addresses` can add local address rows
- [ ] `/account/security` validates password confirm

## Admin
- [ ] `/admin` dashboard loads summary cards
- [ ] `/admin/products` loads product rows
- [ ] `/admin/orders` loads order rows
- [ ] `/admin/inventory` loads inventory rows
- [ ] `/admin/customers` loads customer rows
- [ ] `/admin/payroll`, `/admin/kpi`, `/admin/audit` load without crash

## Error Handling
- [ ] Invalid page returns custom 404
- [ ] Runtime error shows global error boundary
- [ ] Global loading skeleton appears for route transitions
