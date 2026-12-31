import { chromium } from 'playwright-core'

/** Uses the installed Chrome or Chromium. Set CHROME to choose another one. */
export const launch = () => {
  const executablePath =
    process.env.CHROME ?? Bun.which('google-chrome') ?? Bun.which('chromium') ?? undefined
  return chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })
}
