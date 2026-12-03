# Reflections on building FitnessOS

FitnessOS began as a simple personal idea: I wanted a place where recording my training, nutrition, and health felt easy, and where the records would remain useful afterward. It grew into a web app with a Python backend, a database, custom Pages, and a phone experience. The most valuable result of the project is that I now understand much more about how an idea becomes a working product.

## Learning to make apps

Before this project, “make an app” sounded like one large task. In practice, it is a collection of smaller decisions: what the user sees, what happens after a click, how data is validated and stored, how the app recovers from a failure, and how all of that works on another device. A button is not finished when it looks right. It is finished when the whole path from action to saved result makes sense.

I also learned that an app is never only its code. Authentication, deployment, database permissions, backups, phone layout, and the clarity of an error message can determine whether someone can actually use it.

## What a PWA is

A progressive web app, or PWA, is a website that can behave more like an installed app. It can have a home-screen icon, open in an app-like window, and use browser features such as local storage and a service worker. It still runs through the browser's platform. Installing it does not automatically make all of its data available offline.

FitnessOS made that distinction concrete for me. I added an installable shell and a local queue for strength sets, but other writes still need a connection, and the app needs the network to relaunch and authenticate. “Works offline” is a specific promise that must be designed and tested, not a label earned by adding an icon.

## How web app development actually goes

My original mental model was: plan the features, build them, then polish the result. The real process was more circular. A feature that seemed clear in a document changed when I tried to use it on a phone. A layout that worked on desktop exposed awkward navigation. A save that succeeded under ideal conditions raised new questions about duplicate submissions, lost responses, and what the interface should say while an upload is pending.

That is normal web development: build a small version, use it, find the next constraint, and revise both the design and the code. Deployment also changes the problem. Localhost, a hosted Python function, a private database, and a browser on my phone each reveal different issues.

## Using what I learn in class

Classes give me building blocks: functions, data structures, databases, state, validation, and ways of breaking a problem down. FitnessOS gave those ideas a reason to exist. A database schema became a way to keep one person's records separate from another's. An idempotency key became a way to avoid creating the same set twice when a request is retried. An event listener connected a person's action to a visible change. Tests became a way to examine a behavior I could otherwise only hope was correct.

I learned more when I followed a feature all the way through: **user action → browser state → request → Python handler → database → response → updated screen**. That path makes classroom concepts feel less like isolated exercises and more like tools for making something real.

## Researching an app

Research was not just looking for a technology and copying an example. I had to study the task itself: how quickly someone should be able to log a set, what they might want to see later, how a notebook-like Page should feel, and which information is genuinely useful on a phone. I compared interfaces, read documentation when a platform constraint mattered, and wrote down decisions so that an old idea would not silently become a current requirement.

The strongest research questions were practical: *What happens if the network drops? What would I expect after pressing Save? Could I explain where this record lives?* Those questions often led to better designs than asking which feature would sound most impressive.

## Developing with AI

AI helped me move from an idea to a prototype much faster. It could suggest designs, inspect code, explain unfamiliar concepts, and help me investigate bugs. But speed came with a responsibility: I had to decide what I actually wanted, check whether the result matched it, and understand enough of the data flow to recognize when a change broke something elsewhere.

I found AI most useful as a collaborator in a loop: describe the behavior, ask for a small implementation or explanation, review the diff, use the app, and give precise feedback. Vague requests produced vague results. Specific observations—such as a sidebar overlapping or a save message claiming too much—made the next iteration better. I do not need to type every line myself to learn, but I do need to stay responsible for the decisions and the claims the product makes.

## First principles and audacity

First-principles thinking helped whenever I was tempted to accept a familiar pattern without asking what problem it solved. I did not need a native app just because I wanted FitnessOS on my phone; a web app could meet the immediate need. I did not need to change frameworks merely because a complex interface was difficult; I needed to understand the event, state, render, and save path. And I could not call a set “saved” on the server simply because the browser had accepted it locally.

Audacity mattered too. At the start, an account-owned, installable fitness workspace with custom Pages and reliable logging was well beyond the scale of projects I had built. Trying it anyway forced me to learn things I would never have learned by waiting until I felt fully prepared. Audacity gets the first version built; first principles keep that ambition attached to reality.

## Why iteration is the best part

The best development loop I found was **make something → use it → notice friction → change it → use it again**. Every round made my understanding more precise. Some features became simpler. Others needed deeper engineering than I expected. Feedback from an actual screen was more informative than imagining a perfect final design.

FitnessOS is still a prototype, with real device checks and future ideas left to explore. That no longer feels like a failure to finish. It feels like the nature of making a product: each working version is both useful now and a better question for the next iteration.
