# responsive-animated-ui

A Claude skill (and Claude Code plugin) that builds and redesigns web pages so they work from phone to desktop, move with purpose and do not look AI-generated.

- **Responsive:** phone-first layout rules.
- **Unslop:** an audit and nine passes that remove the usual AI look.
- **Motion:** scroll reveals, text splits, pinned scenes, sideways galleries, stacked cards, loader, hover effects. Plain CSS and JavaScript, no libraries.
- **Checked:** a script tests five screen widths, reduced motion and scripts off.

## Install

### Claude Code (plugin, recommended)

Inside Claude Code, run:

```
/plugin marketplace add dev-manik-mia/responsive-animated-ui
/plugin install responsive-animated-ui@responsive-animated-ui
```

Updates come with `/plugin marketplace update responsive-animated-ui`.

### Claude Code (copy the skill)

```bash
git clone https://github.com/dev-manik-mia/responsive-animated-ui.git
mkdir -p ~/.claude/skills
cp -r responsive-animated-ui/skills/responsive-animated-ui ~/.claude/skills/
```

For one project only, copy it to `.claude/skills/` inside that project instead.

### Claude.ai and the Claude apps

1. Download `responsive-animated-ui.zip` from the latest [release](https://github.com/dev-manik-mia/responsive-animated-ui/releases).
2. On claude.ai, open Settings, then Capabilities, and use Upload skill in the Skills section.

Code execution has to be on for skills to run there. The page checker needs Node and Playwright, which may not be available there, so step 6 may have to be skipped.

### Claude API and Agent SDK

Point your agent at `skills/responsive-animated-ui/`, or upload the same zip through the Skills API.

## Use it

Start a new session, then ask for what you want:

> Build a responsive landing page for my bakery with scroll animations

> Unslop this page and make it work on phones

## Page checker

```bash
npm i -D playwright && npx playwright install chromium
node path/to/responsive-animated-ui/scripts/check.mjs index.html
```

Run it from the folder where Playwright is installed, or set `PLAYWRIGHT_FROM` to that folder.

## Demo

Open `demo/index.html`. The studio in it is invented.

## Credits

- The unslop rules are adapted from [unslop](https://heydamir.design/unslop) by Damir Sokolovsky, CC BY 4.0. See `skills/responsive-animated-ui/references/unslop/LICENSE`.
- Several effects were inspired by [everwell.ae](https://everwell.ae/) and [lavidagroup.com.au](https://lavidagroup.com.au/) and written from scratch. No code, text or images from either site are included.
- Demo photos are CC0, listed in `demo/CREDITS.md`.

## Licence

MIT, except `references/unslop/`, which is CC BY 4.0.
