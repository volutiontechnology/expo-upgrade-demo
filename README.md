# Expo upgrade demo: SDK 55 to 58

This is our own demo, not a client app. It shows an Expo app moved up three SDK versions, one version at a time, and what broke on the way.

Plant Care Demo is a small app with the things many apps have: tabs and a second screen, saved data, a local notification, one call to a public weather API, a sound and a backup file. On purpose it starts with some old packages.

Each SDK version is one commit with a tag, so the changes of every step can be read on their own.

| Version | Build | On the emulator |
|---|---|---|
| `sdk-55`, before | works | works |
| `sdk-56`, packages updated only | works | **crashes at start** |
| `sdk-57`, packages updated only | works | **crashes at start** |
| `sdk-58-not-repaired` (branch) | **stops** | not reached |
| `sdk-58`, repaired | works | works |
| `done`, with React Navigation 7 | works | works, and saved data survives the update from `sdk-55` |

## What broke
- `expo-av` is no longer maintained. On SDK 56 and 57 the app builds and passes the type check, then crashes at start. On SDK 58 the build itself stops. Replaced by `expo-audio`, which adds microphone and background permissions unless you turn them off in `app.json`.
- `InteractionManager` and two `StatusBar` settings were removed from React Native. Only the type check reports it: the JavaScript bundle still builds.
- `File.write()` in `expo-file-system` now has to be awaited.
- An old setting kept the Android target at API 35. Without it, Expo targets API 36.
- React Navigation 6 to 7: npm refuses to update the three packages in place. Remove them, then add them again.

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
