# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript, no heavy UI libraries. `liquid-glass-react` for Liquid Glass in Chromium, with a CSS fallback (backdrop-filter) in Safari and Firefox, detected by feature check. Static build, no backend, no login. Progress lives in localStorage. Hosting: delegated ("whatever needs the least work from me and is fastest"): static hosting reachable from the iPhone without the Mac running.

## Users

One student (10th grade, Germany) preparing for a Sozialkunde exam about the EU. The exam is on Tuesday, 08.12.2026. He studies on an iPhone (Safari) and a MacBook (Safari), often in short sessions.

## Product Purpose

A personal drill tool that turns the four worksheets of the EU unit into practice that mirrors the test: compare separation of powers (BRD vs. EU), know the five EU institutions, argue the democratic deficit, and know member states, candidates and capitals. Success: he can fill each worksheet's "complete task" without help.

## Positioning

Built 1:1 from his own class worksheets: the tables match the Heft exactly, the keywords are the teacher's keywords, and each sheet ends with a task shaped like the real test.

## Operating Context

- Learning path of 4 sheets (Blatt 1 Gewaltenteilung 24.11., Blatt 2 EU-Institutionen 27.11., Blatt 3 Demokratiedefizit 4.12., Blatt 4 Landkarte und Staaten / Arbeitsblatt 02), each with steps and a final "Komplette Aufgabe".
- Quizzes: choose (4 options, hard distractors from the same region) or write (typo tolerant).
- Tables with view / practice / exam / write modes; drag and drop by finger and tap as alternative.
- Faces quiz from his own uploaded photos only.
- External link: bpb Europapuzzle.

## Capabilities and Constraints

- All content comes from `EU-Training-Vorlage.html`. Data must be carried over 1:1: countries, capitals, country codes, candidates, tables, keywords, keyword rules, mnemonics, learning path. No new facts, no changed keywords.
- No photos loaded from the internet. User photos are downscaled and stored only in localStorage.
- Must work on iPhone Safari and Mac Safari; nothing clipped at 320px width.
- Keyboard: 1–4 answers, Enter continues. Auto-advance after an answer (right ~0.5 s, wrong ~2.5 s with mnemonic), click skips.

## Brand Commitments

German UI, plain short sentences addressed with "du". Apple-like: system font (SF Pro), grouped iOS-style lists, segmented controls. No emoji icons, no gradient text, no ALL-CAPS labels.

## Evidence on Hand

- `EU-Training-Vorlage.html`: full content, data and reference behaviour.
- No photos of the office holders ship with the product; the user adds his own.

## Product Principles

1. Mirror the test: the final task of each sheet looks and grades like the real exam.
2. Never invent or alter facts or keywords from the worksheets.
3. Speed over ceremony: one tap to continue learning where he left off.
4. Feedback teaches: a wrong answer shows the right one and the mnemonic.
5. Works on the phone first.

## Accessibility & Inclusion

44px touch targets, visible focus, reduced motion respected, light and dark mode follow the system.
