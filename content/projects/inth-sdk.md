---
title: "Inth SDK"
description: "I'm building the Inth SDK, which is how you add Inth to your app. We started with consent banners, everyone's favorite popup on the web, and made them fast and actually good at their job. The SDK works with 12 web frameworks, iOS, Android, React Native and Expo. One command gets your coding agent to set it up."
order: 1
tags: ["TypeScript", "Swift", "Kotlin", "React Native"]
url: "https://inth.com/docs/sdk"
github: "https://github.com/inthhq/inth"
active: true
featured:
  subject: "Web and mobile consent"
  links:
    Docs: "https://inth.com/docs/sdk"
    Policy Studio: "https://inth.com/blog/policy-studio"
---
I'm building the [Inth SDK](https://inth.com/docs/sdk), which is how you add [Inth](https://inth.com) to your app. We started with consent banners, everyone's favorite popup on the web, and made them fast and actually good at their job. The SDK works with 12 web frameworks, has [native SDKs for iOS and Android](https://inth.com/blog/mobile-sdks), and supports React Native and Expo.

A lot of code is written by agents now, so we build for them too. Run `npx @inth/cli init` and your coding agent sets Inth up for you. After that, you can ask [Claude or ChatGPT](https://inth.com/docs/mcp) to change your consent rules or go through what our audits found.

We use AI to find privacy problems as well. [Code Audit](https://inth.com/docs/code-audit) reviews pull requests for personal data going somewhere it shouldn't, and [Inth Agent](https://inth.com/docs/agent) answers privacy law questions and shows its sources.

I also built an accessibility widget, which is coming in 1.1. Data requests are on the way too.
