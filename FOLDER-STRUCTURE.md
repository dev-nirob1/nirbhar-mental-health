# Nirbhar: Folder Structure

```
nirbhar/
├── index.html              Homepage
├── 404.html                Not-found page
├── pages/
│   ├── about · services · therapists · fees (.html)
│   ├── service-*.html      Six service pages
│   ├── therapist-*.html    Five profiles
│   ├── calm-tools.html     Breathing and grounding
│   ├── resources.html · article-*.html
│   ├── book.html           Three-step booking (not connected)
│   ├── contact · faq · get-help (.html)
│   └── privacy · terms · credits (.html)
├── assets/
│   ├── css/input.css       Edit styles here
│   ├── css/output.css      Built by Tailwind
│   ├── js/main.js          Interactions
│   ├── js/preline.js
│   ├── docs/ · images/
├── package.json
└── .gitignore
```

## Run
1. `npm install`
2. `npm run dev`, then open `index.html` with Live Server
3. `npm run build` before deploying

## Before going live
Replace the name, therapists, fees, address, phone, email, social links and map. Connect the forms. Check the helpline numbers again.
