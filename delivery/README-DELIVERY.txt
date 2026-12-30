================================================================================
 KIVTSD / SAGACIA CATALYST CONSULTING -- DEMO SITE DELIVERY
 kivtsd-solar-pv-demo   (https://deyamwaibong.github.io/kivtsd-solar-pv-demo/)
 Unit PWR/SPV/004/L1 · 42-screen sample · HTML5 static site (GitHub Pages)
================================================================================

WHAT THIS IS

    A working sample of unit PWR/SPV/004/L1 ("Solar Photovoltaic Systems"), built as a
    plain static HTML5 site and published on GitHub Pages. It is a DEMO for
    evaluation: not an LMS package, not a full course, no certificate.

    HTML5 ONLY, BY DECISION. There is no SCORM or xAPI package in this repo.
    No LMS tracking, no study guards, no progress tracker -- navigation is free
    by design, so a reviewer can jump to any screen or demo.

EDITIONS

    EN   English        https://deyamwaibong.github.io/kivtsd-solar-pv-demo/SAMPLE-PLAYER/      plates 25 + 35 PTv3 | audio 46 mp3 | videos 5 | widgets 10
    HA   Hausa          https://deyamwaibong.github.io/kivtsd-solar-pv-demo/PORTFOLIO/ha/      plates 25 + 35 PTv3 | audio 46 mp3 | videos 5 | widgets 10

    Each edition folder holds index.html (the 42-screen player) and content/:
        content/plates-opt/       25 teaching plates (incl. 5 two-panel case contrasts)
        content/ptv3/plates/      35 photo plates for the 5 PTv3 demos
                                  (S07, S13, S19, S25, S31 - 7 plates each, 1792x1024)
        content/ptv3/             5 narrated "living camera" demo widgets (Sxx.html)
        content/audio-mp3/        46 narration mp3 files (41 screens + 5 voiced PTv3 demos)
        content/video/            mentor videos present in this edition
        content/widgets/          10 interaction widgets
        content/media-manifest.json   machine-readable inventory of the edition
                                  (unit, style, teaching rule, every plate with
                                  description + teaching intent, audio, videos, widgets)

WHAT CHANGED IN THIS UPGRADE (December 2026)

    1. Five PTv3 screens (S07, S13, S19, S25, S31) are now Variant-P "photo-plate
       living camera" demos: 7 documentary plates each (Nigerian TVET solar bay,
       PPE-only, no baked overlay text), keyframed pans/zooms, pulse rings,
       consequence plates with red banner, and voice-guided narration.
    2. Voice guide on the demo screens: "Voice on" pill, play-on-access with a
       remembered Stop, "Tap to play" fallback where the browser blocks autoplay;
       leaving the screen exits the voice silently.
    3. Graded quiz rebalanced to 10 items, exactly 2 of each interaction type
       (choice, multi, classify, sequence, hotspot); 80 % to pass, then remediation.
    4. Case screens S08/S14/S20/S26/S32 carry new two-panel contrast plates
       (left: tempting wrong path; right: correct response).
    5. Facilitator Guide and Workshop Manual gained the pre-session checklist,
       section-by-section delivery notes, signed pre-workshop checklist and the
       8 general safety rules adapted to the solar bench.
    6. content/media-manifest.json per edition, and this delivery/ folder
       (MANIFEST.csv with sha256 of every shipped file, these notes, known issues).

HOW TO HOST

    GitHub Pages serves the repo root directly (branch main / master, folder /).
    .nojekyll is present so files are served as-is. No build step is needed.
    To run locally: open index.html from a static server (file:// also works for
    review). ?vo=0 on a player URL turns voice off for that session.

    Any static host works (S3, Netlify, school intranet web root). Relative
    paths only -- no absolute URLs to this domain inside the pages.

VERIFICATION ON THIS BUILD

    - PTv3 widgets: static check, ES5 validity gate, jsdom contract, fingerprint
      (stages 9, gates 2, errors 0), 13-frame contact sheets per demo, voice
      contract probes -- all green; plates load lazily inside the widget.
    - Player: widget display-speed fast path (onload + 100 ms poll fallback).
    - Quiz: truth-table probe -- each of the 5 interaction types grades correct
      and wrong answers, 8/10 passes, 7/10 fails and shows remediation.
    - PCM and YO narration (ITF-SUPA edition): TERMBASE term scan PASS (0
      unadjudicated hits); MEANING back-translation gate PASS with documented
      adjudications (PCM 1 tool-regex gap, YO 16 false positives /
      back-translation artifacts; no text change); INTELLIGIBLE ASR round-trip
      CER within 0.15 after number/unit canonicalisation for every clip except
      one adjudicated ASR paraphrase (PCM S13:s4). See _KNOWN_ISSUES.txt.
    - MANIFEST.csv lists bytes + sha256 for every file; the live site is
      verified file-by-file against the committed blob hashes after publish.
      The hashes are of the SHIPPED files exactly as git stores them and
      GitHub Pages serves them: text files are stored with LF line endings.
      A Windows checkout made with core.autocrlf=true converts some text
      files to CRLF locally, so local hashes of those files can differ from
      the manifest -- compare against the live site or a ZIP download instead.

ROLLBACK

    Backups of every replaced file in this build are kept outside the repos in
    the production works folders: D:\WORK\PRODUCTIONS\ITF-SUPA WORKS\
    rollback_itf_v4_2026-12-29, and D:\WORK\PRODUCTIONS\KIVTSD WORKS\
    narration-wave\rollback_ptv3_p_wave0, rollback_ptv3_p_wave1,
    rollback_quiz_rebalance_2026-12-29, rollback_w4_case_plates_2026-12-29 and
    rollback_w6_manuals_2026-12-29.

Prepared by Sagacia Catalyst Consulting - 30 December 2026
