# Delivery
- [x] Brand foundation, shared shell, config and local storage
- [x] Complete home, booking, Compass, stories, studio, privacy and help
- [x] Additional complete study and wellbeing tools as capacity permits
- [x] Preserve old pages and configure static prerender; preview validated (static export on Tehran host not verified)
- [x] Replace home triage with seven-service selector and audience filter
- [x] Add data-driven service pages and booking/navigation integration
- [x] Add complete per-service tools where capacity permits
- [x] Wide landscape banner at the top of home, paired with its own service option
- [x] Full-bleed glass service tiles with overlay view button and arrow
- [x] Add About, Gallery and Courses pages and simplify the main navigation
- [x] Add AI Gateway service guide with validated input and local fallback
- [x] Verify new routes and the complete recommendation flow in the browser
- [ ] Add the user's new gallery photos after they are uploaded (blocked: photos not yet provided)
- [x] Add email accounts, private student profiles and secure counselor role
- [x] Add authenticated booking with Telegram approval/rejection and scheduled time
- [x] Add student dashboard with countdown, counselor plan and external meeting link
- [x] Add counselor user management and private text/media messaging; voice recording UI included but microphone capture not browser-tested
- [x] Register the Telegram webhook on the published site and verify Telegram accepted it
- [ ] Complete the live bot approval flow after the counselor sends the one-time connection code from the admin panel
- [x] Grant admin automatically to the first two registered accounts; later signups are students (verified with three temporary users, then cleaned up)

## Deliberate cuts
- Offline/PWA, XP badges, automatic timetable generation, streak counter, and service-finder quiz omitted; no unfinished controls were added.
- Static deployment output and Tehran hosting remain unverified; framework routing retained rather than replaced with HashRouter.
