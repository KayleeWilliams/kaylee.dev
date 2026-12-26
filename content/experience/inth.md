---
role: "Founding Engineer"
description: "I've been at Inth since day one. I co-authored [c15t](/projects#c15t), the open-source consent library that grew into the [Inth SDK](/projects#inth-sdk), and I've built most of both. I also make a lot of the product decisions and do a lot of our customer support."
logo: "/experience/inth/logo.webp"
logoDark: "/experience/inth/logo.webp"
company: "Inth"
url: "https://inth.com"
startDate: "2025-02-01"
tech:
  [
    "React",
    "Typescript",
    "Next.js",
    "TailwindCSS",
    "PostgreSQL",
    "Figma",
    "RAG AI",
  ]
---
For c15t v3, I wanted to get rid of a backend call. Next.js had to wait for it before it could show a banner. My first try cached the rules at the edge. It did well in the benchmark, then [fell short in production](/blog/code-doesnt-have-to-ship). Now the rules ship in the bundle and there's nothing to wait for.

On mobile, analytics libraries can start before any JavaScript runs, so we wrote the [mobile SDKs in Swift and Kotlin](https://inth.com/blog/mobile-sdks).

I also work on [Code Audit](https://inth.com/docs/code-audit), [Website Audit](https://inth.com/docs/website-audit) and our [script registry](https://inth.com/blog/script-registry). The registry holds each new version of a vendor's script for 24 hours before it reaches your site.

I built our accessibility widget too, which is coming in 1.1.
