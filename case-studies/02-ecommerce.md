# Loam & Linen: E-commerce · Responsive web

> **Self-initiated concept.** Loam & Linen is a fictional product designed for this portfolio. It was not commissioned by a client, and no user research or usability testing has been conducted yet.

A calm, editorial store for sustainably made home goods.

**Live case study:** https://sidney004.github.io/uiux-design-portfolio/#/case/ecommerce · **Interactive prototype:** https://sidney004.github.io/uiux-design-portfolio/#/app/ecommerce

| Role | Platform | Typography | Palette |
|---|---|---|---|
| Sole designer, concept to coded prototype | Responsive web (desktop + mobile) | Lora + Inter | `#f7f3ee` `#2f4a3a` `#a8582f` `#2b2420` `#e2d8cc` `#2f7d4f` |

## 1. The problem
Shoppers who care about sustainability struggle to verify claims, compare materials and trust small brands. Typical store templates bury that information and push urgency tactics that erode trust.

## 2. Who it's for (provisional persona)
**Daniel, 34**, Architect furnishing a first home

> "If a store won't tell me what it's made of and where, I assume the worst."

**Needs**
- Material and origin details up front
- Honest delivery dates and costs before checkout
- A checkout that doesn't ambush him with fees

**Frustrations**
- Fake countdown timers
- Shipping cost revealed on the last step
- Forced account creation

_This persona is based on desk research and assumptions, not interviews. Validating it would be the first research step._

## 3. Design goals
1. Surface material, origin and care information on every product
2. Show delivery cost and date before checkout
3. Guest checkout in three clear steps with recoverable errors

## 4. User flows
**Discover → buy:** Homepage → Product listing → Product details → Cart → Checkout → Order confirmed

**Track an order:** Confirmation email → Order tracking → Delivery timeline

## 5. Wireframes
Low-fidelity wireframes for home, listing, product, checkout are rendered on the live case study page.

## 6. High-fidelity screens (in the prototype)
- [Homepage](https://sidney004.github.io/uiux-design-portfolio/#/app/ecommerce/home)
- [Product listing](https://sidney004.github.io/uiux-design-portfolio/#/app/ecommerce/shop)
- [Product details](https://sidney004.github.io/uiux-design-portfolio/#/app/ecommerce/product/p1)
- [Shopping cart](https://sidney004.github.io/uiux-design-portfolio/#/app/ecommerce/cart)
- [Checkout](https://sidney004.github.io/uiux-design-portfolio/#/app/ecommerce/checkout)
- [Order tracking](https://sidney004.github.io/uiux-design-portfolio/#/app/ecommerce/track)

## 7. Key design decisions
### Editorial serif with a utilitarian sans
Lora brings warmth and craft to headlines and prices; Inter keeps specifications, forms and filters crisp and scannable.

### 'Made of' panel above the fold
Material, origin and certification sit directly under the price, not in a collapsed tab, because they are this audience's main buying criteria.

### Cost transparency in the cart
A free-shipping progress bar and an estimated delivery date appear in the cart, so the order total never surprises at checkout.

### Three-step guest checkout
Contact & delivery, shipping method, then payment, with a persistent order summary. Errors are inline and the form keeps everything the user typed.

## 8. States and edge cases covered
- Hover zoom and quick-add on product cards
- Filter and sort with live result counts and an empty state
- Out-of-stock variant handling
- Add-to-cart feedback toast
- Quantity stepper with stock limits
- Checkout validation and declined-card error (card ending 0002)
- Processing and confirmation states
- Order-tracking timeline

## 9. Accessibility
- Colour swatches carry text names, not colour alone
- Filters are real checkboxes, operable by keyboard
- Form fields have visible labels and autocomplete attributes
- Focus is returned to the trigger after dialogs close
- Prices and totals announced with aria-live when the cart changes

## 10. How success would be measured (planned, not yet run)
- Cart-to-checkout and checkout completion rate (A/B against a baseline template)
- Share of support questions about materials and shipping
- Time to find a product matching a material filter
- Checkout error-recovery rate

## 11. What I'd do next
- Reviews with verified-purchase badges
- Saved addresses for returning customers
- Test whether the 'Made of' panel changes add-to-cart rate
