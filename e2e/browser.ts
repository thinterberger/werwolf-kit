import { chromium } from 'playwright-core'

/** Uses the installed Chrome or Chromium. Set CHROME to choose another one. */
export const launch = () => {
  const executablePath =
    process.env['CHROME'] ?? Bun.which('google-chrome') ?? Bun.which('chromium')
  return chromium.launch(
    typeof executablePath === 'string' ? { executablePath } : { channel: 'chrome' },
  )
}
