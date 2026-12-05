NAWA Demo Clothing Store

 Project overview :
This is a demo clothing store built with React and TypeScript Visitors can browse clothes and search the catalog They can filter by category and save favorites They can add items to the cart and create demo reservations.

 How the app starts :
1. index.html provides the place where the app appears and shows a loading message before React starts.
2. main.tsx starts React and sets up Tailwind styles and React Query.
3. App.tsx sets up browser navigation.
4. Routes.tsx decides which page appears for each address.

Double click start-nawa.bat to install the required packages if needed and start the app You can also run npm install and then npm run dev from the React-5 folder.

 Pages and navigation :
/shows the homepage and new clothing pieces.

/shop shows the full product collection.

/favorites shows saved products.

/admin/products lets the visitor manage products.

/products/:id shows product details and lets the visitor choose options.

/cart shows the cart and demo checkout.

/reservations shows saved reservations.

/home redirects to the homepage.

 Parts of the store :
Storefront.tsx contains the homepage hero and categories and new arrivals and store story.

ProductsApi.tsx displays product cards and supports search and category filters and favorites.

ProductDetailsPage.tsx displays product details and lets the visitor choose size and color and quantity.

ProductForm.tsx is used to add and edit products.

DeleteApi.tsx deletes a product from the catalog.

CartPage.tsx lets visitors change quantities and remove items and place a demo order.

ReservationsPage.tsx displays reservations and lets visitors cancel them.

 Data and features :
useState stores temporary information such as selected categories and form values and product image status.

Zustand : shares products and cart items and favorites and reservations and orders across the app.

Routes : decide which page appears for each address.

useQuery : reads the product list from the local store and tracks loading and error states It caches results for five minutes.

useMutation : adds and edits and deletes products It refreshes the product query after each change.

useMemo : prepares category filters and the visible product list.

useEffect : is not currently used in the React app.

localstorage : saves products and cart items and favorites and reservations and orders after the page is refreshed.

 Products and APIs :
The starting product catalog is stored in `src/data/products.ts`.

The shopApi.ts file reads and changes products through Zustand. It does not connect to a remote API server.

The project does not use an external database or a real product service.

Cart and reservations :
Visitors can add products to the cart and choose size and color and quantity.

The cart calculates the total and can save a demo order.

Reservations are saved in the browser and can be canceled later.

These features do not reserve real stock or process real payments.

 Design and project limits :
The design uses Tailwind CSS. src/index.css loads Tailwind and keeps product images at a consistent size.

Product and order data stays in the browser The store is a demo and does not send orders to a real shop.
The design uses Tailwind CSS. `src/index.css` loads Tailwind and keeps product images at a consistent size.

Product and order data stays in the browser. The store is a demo and does not send orders to a real shop.
