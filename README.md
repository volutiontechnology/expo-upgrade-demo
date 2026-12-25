# Expo upgrade demo: SDK 55 to 58

This is our own demo, not a client app. It shows an Expo app moved up three SDK versions, one version at a time, and what broke on the way.

Plant Care Demo is a small app with the things many apps have: tabs and a second screen, saved data, a local notification, one call to a public weather API, a sound and a backup file. On purpose it starts with some old packages.

Each SDK version is one commit, so the changes of every step can be read on their own. The tag `sdk-55` is the app before the upgrade.

## The Android build
Start it under Actions > android > Run workflow. It then:
1. installs the packages, checks the types and makes the Android project with `expo prebuild`
2. builds the release files: an AAB (the format Google Play takes) and an APK (for a phone)
3. signs both with a key made in that run and deleted right after
4. uses every part of the app once on an Android emulator and takes pictures
5. if you give it the number of an older run, installs that version first, updates it and checks that the saved plant is still there

The time of each step is on the run's summary page.

## What it is not
- It is not in any store, and the throwaway key means these files can't be uploaded to one.
- It is a small app. A bigger one, with native code of its own or many packages, takes longer.
- No iPhone build is made here.

Weather data: [Open-Meteo](https://open-meteo.com). Made by [Volution Technology](https://volutiontechnology.com). No licence is given for reuse.
