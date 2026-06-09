# JK Tours And Travels Website & Backend

A premium, modern, and responsive full-stack travel booking website and real-time management system for **JK Tours And Travels**, a trusted travel agency based on Whitefield Main Road, Bengaluru.

Designed with high visual appeal, matching the slate-teal and golden-yellow color scheme of the official corporate logo, combined with real-time WebSocket dashboard sync and persistent database storage.

---

## Key Features

1. **Brand-Aligned Theme**: Cohesive design system built around the logo colors, with a warm accent orange for calls to action.
2. **Clean & Fast Layout**: 
   - Clean, lightweight pages that render instantly with zero loading delay.
   - High-contrast typography and semantic HTML tags.
3. **Interactive Fleet Showcase**: Switch between vehicle types (Sedan, SUV, Innova, Tempo Traveller, Mini Bus) to view detailed specs.
4. **Real-Time Booking API**:
   - Immediate WebSocket synchronization between customer form submissions and the administrator console.
   - Synthesis of notification chimes using the Web Audio API on new arrivals.
5. **Customer Testimonials**: Carousel slider featuring client reviews from Whitefield and Bengaluru.
6. **Masonry Gallery with Lightbox**: Interactive travel gallery with alternating columns masonry layout. Click on any destination to view it in a full-screen high-res lightbox overlay.
7. **Embedded Location & WhatsApp Badge**:
   - Floating WhatsApp badge for quick chat.
   - Direct Google Maps directions embed.

---

## Directory Structure

```text
├── index.html        # Customer landing page with all structured sections
├── admin.html        # Live real-time administrator booking dashboard
├── server.js         # Node/Express server serving API and WebSocket channels
├── db.js             # File-system JSON database utility
├── bookings.json     # Data file storage for booking inquiries
├── package.json      # Node dependency configurations
├── css/
│   └── style.css     # Core stylesheet, variables, responsiveness, and keyframe animations
├── js/
│   ├── main.js       # Customer frontend interactions, GSAP timelines, and API client
│   └── admin.js      # Administrator dashboard logic, WebSockets client, and audio synthesis
└── images/
    ├── logo.png      # Official JK Tours & Travels Logo
    ├── hero-bg.png   # Western Ghats scenic background image
    ├── fleet-*.png   # Fleet vehicles (sedan, suv, innova, tempo, minibus)
    └── gallery-*.png # Destination images (mysore, coorg, ooty, hampi)
```

---

## Technology Stack

- **Backend**: Node.js, Express.js, Socket.io (WebSocket framework), CORS
- **Storage**: Asynchronous JSON-file data store (`bookings.json`)
- **Frontend**: HTML5, Vanilla CSS3 (Custom Variables, CSS Columns, Flexbox, Grids)
- **Animations**: GSAP (GreenSock) & ScrollTrigger CDN integration
- **Iconography**: Lucide SVGs (loaded dynamically via CDN)

---

## Running Locally

### 1. Install Dependencies
Run the following command in the project root directory:
```bash
npm install
```

### 2. Start the Server
Start the Express server task:
```bash
npm start
```
The server will bind to port `3000`.

### 3. Open the Interfaces
- **Customer Page**: Navigate to [http://localhost:3000](http://localhost:3000)
- **Admin Dashboard**: Navigate to [http://localhost:3000/admin](http://localhost:3000/admin)

Submit a test booking inquiry on the customer page and watch it instantly propagate to the admin page accompanied by a synthesized notification bell!
