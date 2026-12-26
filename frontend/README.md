# Voice Narration frontend

The React pages of Voice Narration, built with TypeScript, Vite and Tailwind CSS. To set up and start the whole app, see the [main README](../README.md).

## Commands

Run these in the `frontend` folder:

| Command | What it does |
| --- | --- |
| `npm ci` | Install the packages |
| `npm run dev` | Start the app at <http://localhost:5173> |
| `npm test -- --run` | Run the tests once |
| `npm run test:ui` | Run the tests in a browser page |
| `npm run type-check` | Check the types |
| `npm run lint` | Check the code with ESLint |
| `npm run format` | Rewrite `src` and `tests` with Prettier |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve the build on this machine |

The tests use Vitest and MSW, so no service has to run. The main README lists the [test results](../README.md#tests).

The files in `docker/` do not build, because they need a `pnpm-lock.yaml` that is not in the repository.

## Settings

| Setting | Default | Service |
| --- | --- | --- |
| `VITE_AUTH_API_BASE_URL` | `http://localhost:9000` | Login and sign-up, which have no backend yet |
| `VITE_VOICE_API_BASE_URL` | `http://localhost:8002` | Voice service |
| `VITE_TTS_API_BASE_URL` | `http://localhost:8003` | Inference service |

To change one on your machine, copy `.env.example` to `.env.development.local`, edit it and restart `npm run dev`. For a build, use `.env.production.local`. Git ignores both files.

`.env.development` holds the values for `npm run dev`. The other names in it have no effect.

## License

[MIT](../LICENSE)
