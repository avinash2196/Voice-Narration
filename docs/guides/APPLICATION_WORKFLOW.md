# How the app works

A short tour of the pages. To install, start and set up the app, see the [main README](../../README.md).

## Pages

| Page | Address | What it does |
| --- | --- | --- |
| Login | `/auth/login` | Shows the login form |
| Sign up | `/auth/signup` | Shows the sign-up form |
| Home | `/` | Links to the two pages below |
| Voice Management | `/voices` | Add, manage and use voices, in four tabs |
| Text to Speech | `/tts` | Generate speech, the same as the Generate Speech tab |

Login and sign-up have no backend yet, so they do not work. Without a session, the other pages send you to the login page. The [main README](../../README.md) shows how to open the app anyway.

Voice Management has the tabs **Record Voice**, **Upload Voice**, **Voice Library** and **Generate Speech**. It opens on Voice Library.

## Add a voice

- **Record Voice:** press **Start**, speak, and press **Stop**. Enter a name and press **Upload Recording**, or press **Discard** to start again.
- **Upload Voice:** select an MP3, WAV or OGG file of up to 100 MB and press **Upload**. The voice is called "Unnamed Voice" until you rename it.

The new voice then appears in Voice Library, and you can use it at once. It is deleted 5 days after you added it.

## Voice Library

Google voices come first, then recorded and uploaded voices with the newest first.

| Button | Google voices | Recorded and uploaded voices |
| --- | --- | --- |
| **Play** | No | Yes |
| **Edit** (rename) | Yes, until the voice service restarts | Yes |
| **Delete** | No | Yes |

## Generate speech

1. Enter your text. The code names a limit of 20,000 characters, but nothing checks it yet.
2. Choose a provider. It decides which voices you can select:

   | Provider | Voices |
   | --- | --- |
   | Google Cloud Text-to-Speech | Google voices, in English or Hindi |
   | Chatterbox voice cloning | Recorded and uploaded voices. Also choose English or Hindi under **Language**. |

3. Select a voice and press **Generate Speech**.

When the audio is ready, a player appears with a **Download** button. If something goes wrong, the page shows "Generation Failed" and the reason.

Both providers need setup first. Without it, Google audio is silent and Chatterbox shows an error.

## Generation History

Earlier generations are listed below the form, newest first, 10 on each page. You can search their text or filter them by voice. **Play** opens one in the player, where you can also download it. **Delete** removes it and its audio.
