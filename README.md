# COLLECTION OF FASHION

A responsive fashion storefront built with HTML, CSS, vanilla JavaScript, Bootstrap 5, and a JSON product catalog. The shopping bag and wishlist are saved in the browser's localStorage.

## Run with VS Code and Live Server

1. Open this project folder in Visual Studio Code.
2. Install the **Live Server** extension by Ritwick Dey if it is not already installed.
3. In the Explorer, right-click `index.html` and select **Open with Live Server**. Alternatively, open `index.html` and select **Go Live** in the status bar.
4. Browse the collections, open product details, and add products to your bag or wishlist. Your saved items remain in the same browser.

The site loads `products.json` with `fetch`, so use Live Server (or another local HTTP server) rather than opening the HTML file directly. Bootstrap and the product photography are loaded from external URLs, so an internet connection is needed for those assets.

## Pages

- `index.html` — home, featured collections, newsletter, and search results
- `men.html`, `women.html` — category-filterable collections
- `new-arrivals.html`, `trending.html` — curated product selections
- `product.html?id=1` — product details; change the ID to view another product
- `wishlist.html`, `cart.html` — saved products and shopping bag
- `signup.html`, `order-success.html` — local demo account signup and order confirmation
- `about.html`, `contact.html` — brand story and contact form

## Product data

Edit `products.json` to add or update products. Each product includes an ID, name, category, subcategory, collection tags, image URL, price, discounted price, description, sizes, colors, rating, and stock count.

Checkout requires a local demo account. Account details, orders, bag, and wishlist are stored in the browser's localStorage. Orders are not sent to a server, and the signup flow is not secure authentication; no payment or delivery service is connected. Contact messages and newsletter signups also display on-page confirmations only.
"# Collection-Fashion" 
