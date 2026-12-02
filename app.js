const PRODUCT_FILE = "products.json";
const CART_KEY = "collection-fashion-cart";
const WISHLIST_KEY = "collection-fashion-wishlist";
const ACCOUNT_KEY = "collection-fashion-account";
const ORDERS_KEY = "collection-fashion-orders";

const money = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
}).format(amount);

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

function readStorage(key, fallback) {
  const value = localStorage.getItem(key);
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
}

function getCart() {
  const cart = readStorage(CART_KEY, []);
  return Array.isArray(cart) ? cart : [];
}

function getWishlist() {
  const wishlist = readStorage(WISHLIST_KEY, []);
  return Array.isArray(wishlist) ? wishlist : [];
}

function getAccount() {
  const account = readStorage(ACCOUNT_KEY, null);
  return account && typeof account.name === "string" && typeof account.email === "string" ? account : null;
}

function getOrders() {
  const orders = readStorage(ORDERS_KEY, []);
  return Array.isArray(orders) ? orders : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateHeaderCounts();
}

function saveWishlist(wishlist) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  updateHeaderCounts();
}

function updateHeaderCounts() {
  const cartCount = getCart().reduce((total, item) => total + item.quantity, 0);
  const wishlistCount = getWishlist().length;
  document.querySelectorAll("[data-cart-count]").forEach((item) => {
    item.textContent = cartCount;
  });
  document.querySelectorAll("[data-wishlist-count]").forEach((item) => {
    item.textContent = wishlistCount;
  });
}

function headerMarkup() {
  return `
    <header class="site-header">
      <div class="container header-inner">
        <button class="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false">☰</button>
        <a class="brand" href="index.html" aria-label="Collection Of Fashion home">COLLECTION<span>OF FASHION</span></a>
        <nav class="main-nav" aria-label="Main navigation">
          <a href="men.html">Men</a>
          <a href="women.html">Women</a>
          <a href="new-arrivals.html">New arrivals</a>
          <a href="trending.html">The edit</a>
          <a href="about.html">Our story</a>
          <a href="signup.html">Account</a>
        </nav>
        <div class="header-actions">
          <form class="search-form" role="search">
            <label class="visually-hidden" for="site-search">Search the collection</label>
            <input id="site-search" name="q" placeholder="Search" autocomplete="off">
            <button type="submit" aria-label="Search">⌕</button>
          </form>
          <a class="icon-link" href="wishlist.html" aria-label="Wishlist">♡<span class="count-badge" data-wishlist-count>0</span></a>
          <a class="icon-link bag-link" href="cart.html" aria-label="Shopping bag">Bag<span class="count-badge" data-cart-count>0</span></a>
        </div>
      </div>
    </header>`;
}

function footerMarkup() {
  return `
    <section class="newsletter">
      <div class="container newsletter-inner">
        <div>
          <p class="eyebrow">A note from us</p>
          <h2>Good things, delivered occasionally.</h2>
          <p>New collections, thoughtful stories, and a little something for your next order.</p>
        </div>
        <form class="newsletter-form">
          <label class="visually-hidden" for="newsletter-email">Your email address</label>
          <input id="newsletter-email" type="email" placeholder="Your email address" required>
          <button class="button button-dark" type="submit">Subscribe <span>→</span></button>
        </form>
      </div>
    </section>
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <a class="brand brand-light" href="index.html">COLLECTION<span>OF FASHION</span></a>
          <p>Pieces to keep. Moments to remember.<br>Thoughtfully chosen, always.</p>
        </div>
        <div><h3>Explore</h3><a href="men.html">Men</a><a href="women.html">Women</a><a href="new-arrivals.html">New arrivals</a><a href="trending.html">The edit</a></div>
        <div><h3>About</h3><a href="about.html">Our story</a><a href="contact.html">Contact us</a><a href="signup.html">Account</a><a href="wishlist.html">Wishlist</a><a href="cart.html">Shopping bag</a></div>
        <div><h3>Come say hello</h3><p>Monday–Saturday, 10am–6pm<br><a href="mailto:hello@collectionfashion.example">hello@collectionfashion.example</a></p><p class="footer-social">Instagram&nbsp;&nbsp; Pinterest</p></div>
      </div>
      <div class="container footer-bottom"><span>© ${new Date().getFullYear()} COLLECTION OF FASHION</span><span>Made for a life well dressed.</span></div>
    </footer>`;
}

function productCard(product) {
  const saved = getWishlist().includes(product.id);
  const discount = Math.round((1 - product.discount_price / product.price) * 100);
  return `
    <article class="product-card">
      <div class="product-image-wrap">
        <a class="product-image-link" href="product.html?id=${product.id}" aria-label="View ${escapeHTML(product.name)}">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">
        </a>
        ${product.collection.includes("new") ? '<span class="product-label">New</span>' : ""}
        ${discount > 0 ? `<span class="product-discount">-${discount}%</span>` : ""}
        <button class="heart-button${saved ? " is-saved" : ""}" type="button" data-wishlist="${product.id}" aria-label="${saved ? "Remove from" : "Add to"} wishlist" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>
        <button class="quick-add" type="button" data-add="${product.id}" ${product.stock < 1 ? "disabled" : ""}>${product.stock < 1 ? "Sold out" : "Add to bag"} <span>＋</span></button>
      </div>
      <div class="product-info">
        <div class="product-category">${escapeHTML(product.category)} · ${escapeHTML(product.subcategory)}</div>
        <a class="product-name" href="product.html?id=${product.id}">${escapeHTML(product.name)}</a>
        <div class="product-price-row"><div class="product-price"><span>${money(product.discount_price)}</span><del>${money(product.price)}</del></div><span class="product-rating" aria-label="Rated ${product.rating} out of 5"><span aria-hidden="true">★★★★★</span> ${product.rating}</span></div>
      </div>
    </article>`;
}

function productGrid(products, emptyText = "Nothing here just yet. Check back soon.") {
  if (!products.length) return `<div class="empty-state"><span class="empty-mark">✳</span><p>${escapeHTML(emptyText)}</p><a class="button button-outline" href="new-arrivals.html">Explore the collection</a></div>`;
  return `<div class="product-grid">${products.map(productCard).join("")}</div>`;
}

function collectionCards() {
  return `
    <div class="collection-grid">
      <a class="collection-card collection-men" href="men.html"><span>01 / MENSWEAR</span><strong>Men</strong><em>Explore the collection →</em></a>
      <a class="collection-card collection-women" href="women.html"><span>02 / WOMENSWEAR</span><strong>Women</strong><em>Explore the collection →</em></a>
      <a class="collection-card collection-edit" href="trending.html"><span>03 / THE EDIT</span><strong>Trending now</strong><em>Discover the edit →</em></a>
    </div>`;
}

function productSection(title, subtitle, products, link, linkLabel) {
  return `
    <section class="section-block container">
      <div class="section-heading"><div><p class="eyebrow">${subtitle}</p><h2>${title}</h2></div><a class="text-link" href="${link}">${linkLabel} <span>→</span></a></div>
      ${productGrid(products)}
    </section>`;
}

function homePage(products) {
  const query = new URLSearchParams(location.search).get("q");
  if (query) {
    const matches = products.filter((product) => `${product.name} ${product.category} ${product.subcategory}`.toLowerCase().includes(query.toLowerCase()));
    return `<section class="page-intro container"><p class="eyebrow">THE COLLECTION</p><h1>Search results</h1><p>Showing ${matches.length} pieces for “${escapeHTML(query)}”</p></section><section class="container section-block">${productGrid(matches, "We couldn't find a match. Try another search.")}</section>`;
  }
  const latest = products.filter((product) => product.collection.includes("new")).slice(0, 4);
  const latestIds = new Set(latest.map((product) => product.id));
  const trending = products.filter((product) => product.collection.includes("trending") && !latestIds.has(product.id)).slice(0, 4);
  return `
    <section class="hero">
      <div class="hero-content container">
        <p class="eyebrow">THE NEW SEASON · 2026</p>
        <h1>Wear what<br>moves you.</h1>
        <p>Considered pieces for wherever life takes you.<br>Made to be worn, loved, and lived in.</p>
        <a class="button button-gold" href="new-arrivals.html">Discover the collection <span>→</span></a>
      </div>
      <div class="hero-note">A NEW PERSPECTIVE ON EVERYDAY DRESSING</div>
      <a class="hero-scroll" href="#collections" aria-label="Scroll to explore">↓</a>
    </section>
    <section class="container intro-strip"><p class="eyebrow">A wardrobe, thoughtfully considered</p><p>Less, but better. A collection of enduring pieces designed to feel like <em>you</em> — only more so.</p></section>
    <section class="section-block container" id="collections"><div class="section-heading"><div><p class="eyebrow">FIND YOUR FEELING</p><h2>Made for your moments.</h2></div><span class="heading-aside">A COLLECTION FOR EVERY SIDE OF YOU</span></div>${collectionCards()}</section>
    ${productSection("Just arrived.", "FRESH FROM THE ATELIER", latest, "new-arrivals.html", "View all")}
    <section class="campaign">
      <div class="campaign-image"></div>
      <div class="campaign-copy"><p class="eyebrow">THE EVERYDAY ICONS</p><h2>Good style.<br>No special occasion.</h2><p>Pieces with a little more thought and a lot more staying power. Meet the ones you'll reach for again and again.</p><a class="text-link" href="trending.html">Explore the edit <span>→</span></a></div>
    </section>
    ${productSection("The pieces on everyone's mind.", "THE CURRENT EDIT", trending, "trending.html", "Shop the edit")}
    <section class="testimonial"><div class="container testimonial-inner"><p class="eyebrow">KIND WORDS, KEPT CLOSE</p><div class="quote-mark">“</div><blockquote>It feels like someone finally understood what I wanted my wardrobe to be: easy, beautiful, and entirely my own.</blockquote><p class="quote-author">ANANYA S. &nbsp;·&nbsp; VERIFIED CUSTOMER</p><div class="quote-dots" aria-hidden="true">● &nbsp; ○ &nbsp; ○</div></div></section>`;
}

const pageConfig = {
  men: { title: "The modern gentleman.", subtitle: "MENSWEAR, WITH INTENTION", intro: "Considered layers, everyday icons, and the details that make a difference.", category: "Men" },
  women: { title: "An expression of you.", subtitle: "WOMENSWEAR, REIMAGINED", intro: "A thoughtful collection for wherever the day — or the evening — takes you.", category: "Women" },
  "new-arrivals": { title: "The latest, considered.", subtitle: "JUST LANDED", intro: "Fresh perspectives, thoughtfully made. Meet the newest pieces in our collection." },
  trending: { title: "The pieces we're loving.", subtitle: "THE COLLECTION EDIT", intro: "A closer look at the pieces earning a place in your everyday rotation." }
};

function catalogPage(page, products) {
  const config = pageConfig[page];
  const query = new URLSearchParams(location.search);
  let visible = products.filter((product) => {
    if (config.category && product.category !== config.category) return false;
    if (page === "new-arrivals" && !product.collection.includes("new")) return false;
    if (page === "trending" && !product.collection.includes("trending")) return false;
    return true;
  });
  const categories = [...new Set(visible.map((product) => product.subcategory))].sort();
  const selectedCategory = query.get("category") || "";
  const search = query.get("q") || "";
  const sort = query.get("sort") || "";
  if (selectedCategory) visible = visible.filter((product) => product.subcategory === selectedCategory);
  if (search) visible = visible.filter((product) => `${product.name} ${product.subcategory}`.toLowerCase().includes(search.toLowerCase()));
  if (sort === "low") visible.sort((a, b) => a.discount_price - b.discount_price);
  if (sort === "high") visible.sort((a, b) => b.discount_price - a.discount_price);
  if (sort === "rating") visible.sort((a, b) => b.rating - a.rating);
  return `
    <section class="page-intro container"><p class="eyebrow">${config.subtitle}</p><h1>${config.title}</h1><p>${config.intro}</p></section>
    <section class="container catalog-section">
      <div class="catalog-toolbar">
        <span>${visible.length} considered pieces</span>
        <div class="catalog-controls">
          <label class="visually-hidden" for="category-filter">Filter by category</label>
          <select id="category-filter" aria-label="Filter by category"><option value="">All categories</option>${categories.map((category) => `<option value="${escapeHTML(category)}"${category === selectedCategory ? " selected" : ""}>${escapeHTML(category)}</option>`).join("")}</select>
          <label class="visually-hidden" for="sort-products">Sort products</label>
          <select id="sort-products" aria-label="Sort products"><option value="">Sort by</option><option value="low"${sort === "low" ? " selected" : ""}>Price: low to high</option><option value="high"${sort === "high" ? " selected" : ""}>Price: high to low</option><option value="rating"${sort === "rating" ? " selected" : ""}>Top rated</option></select>
        </div>
      </div>
      ${productGrid(visible, "No pieces match those filters. Try another category.")}
    </section>`;
}

function detailsPage(products) {
  const id = Number(new URLSearchParams(location.search).get("id"));
  const product = products.find((item) => item.id === id);
  if (!product) {
    return `<section class="empty-state page-empty"><span class="empty-mark">✳</span><h1>We couldn't find that piece.</h1><a class="button button-outline" href="new-arrivals.html">Explore the collection</a></section>`;
  }
  document.title = `${product.name} — COLLECTION OF FASHION`;
  const selectedSize = product.sizes[0];
  return `
    <section class="container detail-section">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="${product.category === "Men" ? "men.html" : "women.html"}">${product.category}</a><span>/</span><span>${escapeHTML(product.name)}</span></nav>
      <div class="detail-grid">
        <div class="detail-image"><img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}"></div>
        <div class="detail-copy">
          <p class="eyebrow">${escapeHTML(product.category)} · ${escapeHTML(product.subcategory)}</p>
          <h1>${escapeHTML(product.name)}</h1>
          <div class="detail-rating"><span>★★★★★</span> ${product.rating} <span class="review-count">· Thoughtfully reviewed</span></div>
          <div class="detail-price"><strong>${money(product.discount_price)}</strong><del>${money(product.price)}</del><span class="save-label">SAVE ${Math.round((1 - product.discount_price / product.price) * 100)}%</span></div>
          <p class="detail-description">${escapeHTML(product.description)}</p>
          <div class="detail-option">
            <div class="option-heading size-option-heading">
              <div class="size-option-label"><strong>Select your size</strong><span class="size-selected" aria-live="polite">Selected: ${escapeHTML(selectedSize)}</span></div>
              <a href="contact.html">Need sizing help?</a>
            </div>
            <div class="size-options" role="group" aria-label="Available sizes">${product.sizes.map((size, index) => `<button type="button" class="size-choice${index === 0 ? " active" : ""}" data-size="${escapeHTML(size)}" aria-pressed="${index === 0}">${escapeHTML(size)}</button>`).join("")}</div>
          </div>
          <button class="button button-dark add-detail" type="button" data-add="${product.id}" data-detail="true" ${product.stock < 1 ? "disabled" : ""}>${product.stock < 1 ? "Sold out" : "Add to bag"} <span>→</span></button>
          <button class="detail-wishlist" type="button" data-wishlist="${product.id}" aria-pressed="${getWishlist().includes(product.id)}">${getWishlist().includes(product.id) ? "♥ Saved to your wishlist" : "♡ Add to your wishlist"}</button>
          <p class="stock-note">${product.stock > 0 ? `In stock · ${product.stock} pieces available` : "Currently out of stock"}</p>
          <div class="detail-assurance"><span>◇ Complimentary delivery over ₹10,000</span><span>↺ Easy 14-day returns</span></div>
        </div>
      </div>
    </section>`;
}

function cartPage(products) {
  const cart = getCart();
  const entries = cart.map((entry) => ({ ...entry, product: products.find((item) => item.id === entry.id) })).filter((entry) => entry.product);
  const total = entries.reduce((sum, entry) => sum + entry.product.discount_price * entry.quantity, 0);
  const pieceCount = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const delivery = total >= 10000 ? 0 : total > 0 ? 500 : 0;
  const deliveryMessage = delivery === 0
    ? "Complimentary delivery unlocked."
    : `Add ${money(10000 - total)} more for complimentary delivery.`;
  const account = getAccount();
  const registered = new URLSearchParams(location.search).get("registered") === "1";
  const itemsMarkup = entries.map(({ product, quantity, size }) => `
    <article class="cart-item">
      <a href="product.html?id=${product.id}"><img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}"></a>
      <div class="cart-item-copy"><p class="product-category">${escapeHTML(product.category)} · ${escapeHTML(product.subcategory)}</p><a class="product-name" href="product.html?id=${product.id}">${escapeHTML(product.name)}</a><p class="cart-variant">Size: ${escapeHTML(size || product.sizes[0])}</p><button class="remove-link" type="button" data-remove="${product.id}" data-size="${escapeHTML(size || "")}">Remove</button></div>
      <label class="visually-hidden" for="quantity-${product.id}-${escapeHTML(size || "one")}">Quantity for ${escapeHTML(product.name)}</label>
      <select class="quantity-select" id="quantity-${product.id}-${escapeHTML(size || "one")}" data-quantity="${product.id}" data-size="${escapeHTML(size || "")}" aria-label="Quantity">${Array.from({ length: Math.max(5, quantity) }, (_, index) => index + 1).map((number) => `<option value="${number}"${number === quantity ? " selected" : ""}>${number}</option>`).join("")}</select>
      <strong class="cart-line-price">${money(product.discount_price * quantity)}</strong>
    </article>`).join("");
  const cartContent = entries.length ? `
    <div class="cart-layout">
      <div class="cart-items">${itemsMarkup}</div>
      <aside class="order-summary">
        <p class="eyebrow">ORDER OVERVIEW</p>
        <h2>Review your order</h2>
        <div class="summary-row"><span>Pieces (${pieceCount})</span><span>${money(total)}</span></div>
        <div class="summary-row"><span>Delivery</span><span>${delivery ? money(delivery) : "Complimentary"}</span></div>
        <p class="delivery-note">${deliveryMessage}</p>
        <div class="summary-total"><span>Total</span><strong>${money(total + delivery)}</strong></div>
        <p class="summary-note">Taxes included in the listed prices.</p>
        ${account ? `<p class="checkout-note">Ready to order as ${escapeHTML(account.name)} (${escapeHTML(account.email)}).</p>` : `<p class="checkout-note">Create an account to continue to checkout.</p>`}
        <button type="button" class="button button-dark checkout-button">${account ? "Place order" : "Create account to order"} <span>→</span></button>
        <p class="checkout-message" aria-live="polite">${registered && account ? "Your account is ready. Place your order when you're ready." : ""}</p>
        <a class="continue-link" href="new-arrivals.html">← Keep discovering</a>
      </aside>
    </div>` : `<div class="empty-state"><span class="empty-mark">♡</span><h2>Your bag is taking a little breather.</h2><p>Find something that feels like you.</p><a class="button button-dark" href="new-arrivals.html">Discover new arrivals <span>→</span></a></div>`;
  return `
    <section class="container cart-section">
      <div class="page-intro cart-intro"><p class="eyebrow">YOUR EDIT, YOUR WAY</p><h1>Your bag<span class="cart-title-count"> (${pieceCount})</span></h1></div>
      ${cartContent}
    </section>`;
}

function signupPage() {
  const account = getAccount();
  if (account) {
    return `
      <section class="account-section">
        <div class="account-shell">
          <div class="account-visual">
            <div class="account-visual-copy"><p>COLLECTION MEMBERS</p><blockquote>“Dressing well should feel effortless.”</blockquote></div>
          </div>
          <div class="account-panel">
            <p class="eyebrow">YOUR ACCOUNT</p>
            <h1>Welcome back, ${escapeHTML(account.name.split(" ")[0] || account.name)}.</h1>
            <p class="account-lead">You’re signed in locally as <strong>${escapeHTML(account.email)}</strong>.</p>
            <div class="account-benefits">
              <div><span>01</span><p><strong>Your bag, kept close</strong>Continue with the pieces you’ve saved.</p></div>
              <div><span>02</span><p><strong>Faster checkout</strong>Your details are ready for the next order.</p></div>
            </div>
            <a class="button button-dark account-main-button" href="cart.html">Continue to your bag <span>→</span></a>
          </div>
        </div>
      </section>`;
  }
  return `
    <section class="account-section">
      <div class="account-shell">
        <div class="account-visual">
          <div class="account-visual-copy">
            <p>COLLECTION MEMBERS</p>
            <blockquote>“The pieces you love, all in one place.”</blockquote>
          </div>
        </div>
        <div class="account-panel">
          <p class="eyebrow">A MORE PERSONAL WAY TO SHOP</p>
          <h1>Create your account.</h1>
          <p class="account-lead">Save your details, keep your favourites close, and move seamlessly to checkout.</p>
          <form class="signup-form">
            <div class="account-field">
              <label for="account-name">Full name</label>
              <input id="account-name" name="name" autocomplete="name" placeholder="Your full name" required maxlength="80">
            </div>
            <div class="account-field">
              <label for="account-email">Email address</label>
              <input id="account-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required maxlength="254">
            </div>
            <label class="account-terms"><input type="checkbox" required><span>I agree to the <a href="about.html">store terms</a> and would like occasional collection updates.</span></label>
            <button class="button button-dark account-main-button" type="submit">Create my account <span>→</span></button>
            <p class="form-message" aria-live="polite"></p>
          </form>
          <p class="account-disclaimer">Demo account: details are saved in this browser only. No password or secure online account is created.</p>
        </div>
      </div>
    </section>`;
}

function orderSuccessPage() {
  const orderId = new URLSearchParams(location.search).get("id");
  const order = getOrders().find((item) => item.id === orderId);
  if (!order) {
    return `<section class="container order-success"><p class="eyebrow">ORDER STATUS</p><h1>We couldn't find that order.</h1><p>Check your order link or return to your bag.</p><a class="button button-outline" href="cart.html">Go to your bag</a></section>`;
  }
  const orderItems = order.items.map((item) => `<li><span>${escapeHTML(item.name)} · Size ${escapeHTML(item.size)} × ${item.quantity}</span><strong>${money(item.lineTotal)}</strong></li>`).join("");
  return `
    <section class="container order-success">
      <div class="order-confirmation">
        <p class="eyebrow">ORDER CONFIRMED</p>
        <h1>Thank you, ${escapeHTML(order.customer.name)}.</h1>
        <p>Your order has been saved successfully in this browser.</p>
        <p class="order-reference">Order reference <strong>${escapeHTML(order.id)}</strong></p>
        <ul class="order-lines">${orderItems}</ul>
        <div class="summary-total"><span>Order total</span><strong>${money(order.total)}</strong></div>
        <p class="account-disclaimer">This is a demo order confirmation. No payment or delivery service has been contacted.</p>
        <a class="button button-dark" href="new-arrivals.html">Continue exploring <span>→</span></a>
      </div>
    </section>`;
}

function wishlistPage(products) {
  const savedIds = getWishlist();
  const savedProducts = products.filter((product) => savedIds.includes(product.id));
  return `<section class="container wishlist-section"><div class="page-intro"><p class="eyebrow">THE PIECES YOU LOVE</p><h1>Your wishlist.</h1><p>A little corner for the things you can't stop thinking about.</p></div>${productGrid(savedProducts, "Your wishlist is waiting for its first favourite.")}</section>`;
}

function aboutPage() {
  return `
    <section class="story-hero"><div class="story-hero-copy"><p class="eyebrow">A LITTLE ABOUT US</p><h1>Style is personal.<br>Getting dressed should be, too.</h1></div></section>
    <section class="story-section container"><div class="story-heading"><p class="eyebrow">OUR POINT OF VIEW</p><h2>Good clothes.<br>Good choices.</h2></div><div class="story-body"><p>COLLECTION OF FASHION began with a simple thought: a wardrobe should make you feel more like yourself. Not more dressed up. Not more on trend. Just more you.</p><p>So we bring together the pieces that earn their place. Thoughtful design, enduring materials and a little attention to the details you notice every time you put them on.</p><p>We believe in buying with care, wearing with joy, and keeping what you love. That's the collection we're building — one considered piece at a time.</p><a class="text-link" href="new-arrivals.html">Find your next favourite <span>→</span></a></div></section>
    <section class="values-strip"><div class="container values-grid"><div><span>01</span><h3>Considered by design</h3><p>Details are never just details. Every choice has a reason.</p></div><div><span>02</span><h3>Made to be kept</h3><p>We choose enduring over fleeting, and quality over more.</p></div><div><span>03</span><h3>Always personal</h3><p>Your style is yours. We're here to help you find it.</p></div></div></section>`;
}

function contactPage() {
  return `
    <section class="container contact-section"><div class="contact-intro"><p class="eyebrow">WE'RE HERE FOR YOU</p><h1>Let's have<br>a conversation.</h1><p>A question about a piece, your order, or just want to say hello? We'd love to hear from you.</p><div class="contact-detail"><span>EMAIL</span><a href="mailto:hello@collectionfashion.example">hello@collectionfashion.example</a></div><div class="contact-detail"><span>STUDIO HOURS</span><p>Monday–Saturday<br>10am–6pm IST</p></div></div><form class="contact-form"><p class="eyebrow">SEND US A NOTE</p><label for="contact-name">Your name</label><input id="contact-name" name="name" autocomplete="name" required><label for="contact-email">Email address</label><input id="contact-email" name="email" type="email" autocomplete="email" required><label for="contact-subject">What can we help with?</label><select id="contact-subject" name="subject" required><option value="">Choose a topic</option><option>My order</option><option>A product question</option><option>Something else</option></select><label for="contact-message">Your message</label><textarea id="contact-message" name="message" rows="4" required></textarea><button class="button button-dark" type="submit">Send your message <span>→</span></button><p class="form-message" aria-live="polite"></p></form></section>`;
}

function renderApp(products) {
  const page = document.body.dataset.page || "home";
  const renderers = {
    home: () => homePage(products),
    men: () => catalogPage("men", products),
    women: () => catalogPage("women", products),
    "new-arrivals": () => catalogPage("new-arrivals", products),
    trending: () => catalogPage("trending", products),
    product: () => detailsPage(products),
    wishlist: () => wishlistPage(products),
    cart: () => cartPage(products),
    signup: signupPage,
    "order-success": orderSuccessPage,
    about: aboutPage,
    contact: contactPage
  };
  document.getElementById("app").innerHTML = (renderers[page] || renderers.home)();
  updateHeaderCounts();
}

function showToast(message) {
  let toast = document.querySelector(".toast-message");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast-message";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function setupVisualEnhancements() {
  const header = document.querySelector(".site-header");
  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 16);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const currentPage = document.body.dataset.page;
  const pageLinks = {
    men: "men.html",
    women: "women.html",
    "new-arrivals": "new-arrivals.html",
    trending: "trending.html",
    about: "about.html",
    signup: "signup.html"
  };
  const currentLink = pageLinks[currentPage];
  if (currentLink) {
    document.querySelectorAll(".main-nav a").forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === currentLink);
    });
  }

  const revealTargets = document.querySelectorAll(
    ".intro-strip, .section-heading, .collection-card, .product-card, .campaign-copy, .campaign-image, .testimonial-inner, .story-heading, .story-body, .values-grid > div, .contact-intro, .contact-form"
  );
  revealTargets.forEach((element) => element.classList.add("reveal-on-scroll"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
    revealTargets.forEach((element) => observer.observe(element));
  } else {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
  }
}

function addToCart(product, button) {
  if (product.stock < 1) return;
  const size = document.querySelector(".size-choice.active")?.dataset.size || product.sizes[0];
  const cart = getCart();
  const existing = cart.find((entry) => entry.id === product.id && entry.size === size);
  if (existing) existing.quantity = Math.min(existing.quantity + 1, product.stock);
  else cart.push({ id: product.id, quantity: 1, size });
  saveCart(cart);
  showToast(`${product.name} added to your bag.`);
  if (button.dataset.detail) button.textContent = "Added to your bag ✓";
}

async function start() {
  document.getElementById("site-header").innerHTML = headerMarkup();
  document.getElementById("site-footer").innerHTML = footerMarkup();
  let products;
  try {
    const response = await fetch(PRODUCT_FILE);
    if (!response.ok) throw new Error(`Could not load ${PRODUCT_FILE}: ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.products)) throw new Error(`${PRODUCT_FILE} must contain a products array.`);
    products = data.products;
  } catch (error) {
    console.error("The product catalog could not be loaded.", error);
    document.getElementById("app").innerHTML = `<section class="empty-state page-empty"><h1>The collection is taking a moment.</h1><p>Please try again shortly.</p></section>`;
    return;
  }
  const validProductIds = new Set(products.map((product) => product.id));
  const savedCart = getCart();
  const validCart = savedCart.filter((entry) => validProductIds.has(Number(entry.id)));
  const normalizedCart = [];
  validCart.forEach((entry) => {
    const product = products.find((item) => item.id === Number(entry.id));
    const size = entry.size || product.sizes[0];
    const existing = normalizedCart.find((item) => item.id === product.id && item.size === size);
    if (existing) existing.quantity += entry.quantity;
    else normalizedCart.push({ id: product.id, quantity: entry.quantity, size });
  });
  if (JSON.stringify(normalizedCart) !== JSON.stringify(savedCart)) saveCart(normalizedCart);
  const savedWishlist = getWishlist();
  const validWishlist = savedWishlist.filter((id) => validProductIds.has(Number(id)));
  if (validWishlist.length !== savedWishlist.length) saveWishlist(validWishlist);
  renderApp(products);
  setupVisualEnhancements();

  document.addEventListener("click", (event) => {
    const menuButton = event.target.closest(".menu-toggle");
    if (menuButton) {
      const nav = document.querySelector(".main-nav");
      const open = nav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(open));
      return;
    }
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      const product = products.find((item) => item.id === Number(addButton.dataset.add));
      if (product) addToCart(product, addButton);
      return;
    }
    const wishlistButton = event.target.closest("[data-wishlist]");
    if (wishlistButton) {
      const id = Number(wishlistButton.dataset.wishlist);
      const wishlist = getWishlist();
      const exists = wishlist.includes(id);
      saveWishlist(exists ? wishlist.filter((item) => item !== id) : [...wishlist, id]);
      wishlistButton.setAttribute("aria-pressed", String(!exists));
      if (document.body.dataset.page === "wishlist") renderApp(products);
      else if (document.body.dataset.page === "product") {
        wishlistButton.setAttribute("aria-label", exists ? "Add to wishlist" : "Remove from wishlist");
        wishlistButton.innerHTML = exists ? "♡ Add to your wishlist" : "♥ Saved to your wishlist";
      } else {
        wishlistButton.classList.toggle("is-saved", !exists);
        wishlistButton.textContent = exists ? "♡" : "♥";
        wishlistButton.setAttribute("aria-label", `${exists ? "Add to" : "Remove from"} wishlist`);
      }
      showToast(exists ? "Removed from your wishlist." : "Saved to your wishlist.");
      return;
    }
    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) {
      const id = Number(removeButton.dataset.remove);
      const cart = getCart().filter((entry) => !(entry.id === id && entry.size === removeButton.dataset.size));
      saveCart(cart);
      renderApp(products);
      return;
    }
    const sizeButton = event.target.closest("[data-size]");
    if (sizeButton && sizeButton.classList.contains("size-choice")) {
      document.querySelectorAll(".size-choice").forEach((button) => {
        button.classList.remove("active");
        button.setAttribute("aria-pressed", "false");
      });
      sizeButton.classList.add("active");
      sizeButton.setAttribute("aria-pressed", "true");
      const selectedSize = document.querySelector(".size-selected");
      if (selectedSize) selectedSize.textContent = `Selected: ${sizeButton.dataset.size}`;
      return;
    }
    if (event.target.closest(".checkout-button")) {
      const message = document.querySelector(".checkout-message");
      const account = getAccount();
      if (!account) {
        location.href = "signup.html?next=checkout";
        return;
      }
      const cart = getCart();
      const entries = cart.map((entry) => ({ ...entry, product: products.find((item) => item.id === entry.id) })).filter((entry) => entry.product);
      if (!entries.length) {
        message.textContent = "Your bag is empty. Add an item before placing an order.";
        return;
      }
      const unavailable = entries.find((entry) => entry.quantity > entry.product.stock);
      if (unavailable) {
        message.textContent = `${unavailable.product.name} has only ${unavailable.product.stock} available. Update the quantity to continue.`;
        return;
      }
      const subtotal = entries.reduce((sum, entry) => sum + entry.product.discount_price * entry.quantity, 0);
      const delivery = subtotal > 0 && subtotal < 10000 ? 500 : 0;
      const orderId = `CF-${Date.now().toString(36).toUpperCase()}`;
      const order = {
        id: orderId,
        customer: { name: account.name, email: account.email },
        items: entries.map(({ product, quantity, size }) => ({
          id: product.id,
          name: product.name,
          size,
          quantity,
          unitPrice: product.discount_price,
          lineTotal: product.discount_price * quantity
        })),
        subtotal,
        delivery,
        total: subtotal + delivery,
        createdAt: new Date().toISOString()
      };
      const orders = getOrders();
      orders.unshift(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      saveCart([]);
      location.href = `order-success.html?id=${encodeURIComponent(orderId)}`;
      return;
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches("#category-filter, #sort-products")) {
      const params = new URLSearchParams(location.search);
      if (event.target.id === "category-filter") {
        if (event.target.value) params.set("category", event.target.value);
        else params.delete("category");
      } else if (event.target.value) params.set("sort", event.target.value);
      else params.delete("sort");
      location.search = params.toString();
    }
    const quantitySelect = event.target.closest("[data-quantity]");
    if (quantitySelect) {
      const cart = getCart();
      const entry = cart.find((item) => item.id === Number(quantitySelect.dataset.quantity) && item.size === quantitySelect.dataset.size);
      if (entry) {
        entry.quantity = Number(quantitySelect.value);
        saveCart(cart);
        renderApp(products);
      }
    }
  });

  document.querySelector(".search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    location.href = query ? `index.html?q=${encodeURIComponent(query)}` : "index.html";
  });

  document.querySelector(".newsletter-form").addEventListener("submit", (event) => {
    event.preventDefault();
    event.currentTarget.innerHTML = `<p class="newsletter-thanks">You're on the list. We'll be in touch.</p>`;
  });

  const signupForm = document.querySelector(".signup-form");
  if (signupForm) signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(signupForm);
    const account = {
      name: String(formData.get("name")).trim(),
      email: String(formData.get("email")).trim().toLowerCase(),
      createdAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
      location.href = "cart.html?registered=1";
    } catch (error) {
      console.error("Could not save the account in this browser.", error);
      signupForm.querySelector(".form-message").textContent = "We couldn't save your account. Check browser storage and try again.";
    }
  });

  const contactForm = document.querySelector(".contact-form");
  if (contactForm) contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    contactForm.querySelector(".form-message").textContent = "Thank you for your note. This demo form is ready to connect to your inbox.";
    contactForm.reset();
  });
}

document.addEventListener("DOMContentLoaded", start);
