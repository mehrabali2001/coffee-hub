# Brew Haha Coffeehouse (Coffee Hub)

A responsive multi-page static website for **Brew Haha Coffeehouse & Bakery**, featuring artisanal coffee, fresh daily pastries, online ordering with cart functionality, catering, event booking, and community programs.

## Features

- Responsive multi-page layout built with **HTML5**, **CSS3**, **JavaScript**, and **Bootstrap 5.3**
- Interactive coffee intro animation and homepage showcase (`index.html`, `home.html`)
- Online menu & ordering flow (`order-online.html`, `beforecheckoutform.html`, `addtocart/`)
- Dedicated pages for pastries, coffee beans & syrups, coffee trailer, catering, and event booking
- Community & info pages (Coffee for Heroes, fundraisers, donations, location info, contact)
- Icons via **Font Awesome 6.5** and typography via **Google Fonts**
- Root `index.html` redirect for smooth hosting on **GitHub Pages**

## Project Structure

```text
.
├── index.html                  # Root redirect to Coffee hub/index.html
├── .gitignore
├── README.md
└── Coffee hub/
    ├── index.html              # Main landing page
    ├── home.html               # Homepage variant
    ├── order-online.html       # Menu & online ordering
    ├── order-online-1.html     # Redirect to order-online.html
    ├── beforecheckoutform.html # Checkout form
    ├── pastry.html             # Pastries & bakery
    ├── coffebeanssyrup.html    # Coffee beans & syrups
    ├── coffeecatering.html     # Coffee catering
    ├── event-booking.html      # Event booking
    ├── trailer.html            # Mobile coffee trailer
    ├── coffee4heros.html       # Coffee for Heroes program
    ├── donation.html           # Donations
    ├── fundraises.html         # Fundraisers
    ├── location-information.html
    ├── contact.html
    ├── style.css               # Main stylesheet
    ├── index.js                # Main JavaScript
    ├── css/                    # Additional & responsive styles
    ├── addtocart/              # Shopping cart module
    └── image/                  # Images & media assets
```

## Getting Started

1. Clone this repository:
   ```bash
   git clone https://github.com/mehrabali2001/coffee-hub.git
   cd coffee-hub
   ```
2. Open `index.html` (or `Coffee hub/index.html`) in your browser — or use VS Code **Live Server** for the best experience.

## Live Demo (GitHub Pages)

Once pushed to GitHub:
1. Go to your repository **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then click **Save**.
4. Your site will be live at `https://mehrabali2001.github.io/coffee-hub/` (the root `index.html` automatically redirects to the main site).
