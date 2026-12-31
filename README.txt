3D PARTY ROOM   /   Quick start
============================

If the previous version is running, close its server window first.
Extract this version into a new folder. Copy your own party.mp3 into the
new public folder if needed. Keep your invite URL to reuse the room.
All guests should reload the site after an upgrade.

ABLY MAU MULTIPLAYER FIX
This release uses @ably/pubsub-device and @ably/pubsub-server v3.4.1.
The browser SDK is bundled in public/vendor. No external legacy Ably
script or extra browser install is needed. Anonymous device IDs persist
in local storage so reloads do not create new IDs for MAU pricing.
Separate tabs still have separate avatars.

UPDATE YOUR EXISTING GITHUB REPO AND VERCEL PROJECT
1. Extract this ZIP. Open the Party3D folder inside it.
2. In your existing GitHub repository, upload these root files:
   package.json, package-lock.json, vercel.json, .gitignore,
   .vercelignore, vendor-entry.mjs and README.txt.
   Then in api/ upload token.js and in public/ upload app.js and index.html.
   Create public/vendor/ by uploading or creating the files at the paths
   shown in the ZIP. ALL files in public/vendor/ must be present.
   Or copy the entire extracted folder contents over your local Git repo
   (keep .git and your own party.mp3) and commit/push the changes.
3. Vercel normally redeploys automatically on a push to the connected
   production branch. If not, use Deployments to redeploy the NEW commit.
   The Node.js runtime should be 22.x (or compatible newer version).
   Keep the Other preset, public output directory and default npm install.
   The bundled SDK is already built; no custom build command is needed.
4. Leave ABLY_API_KEY configured in the project's Environment Variables.
   If the previous key was shared publicly or in chat, rotate it in Ably
   and replace it in Vercel before deploying. Do not add it to GitHub.
5. Open the deployed site on two devices using this SAME complete link
   (the portion following # must be identical). Hard refresh both.
   Check that both show 2 online, see both avatars and receive movements.
   Tap the people count to see room ID and connection status.
6. If offline, inspect the browser Network tab: /api/mode should return
   cloud, /api/token should return HTTP 200, and
   /vendor/ably-device.mjs should load successfully.
   The legacy ably.min-2.js must no longer be requested. The UI reports
   an error code when available. If a token endpoint fails, check Vercel
   logs and the ABLY_API_KEY configuration, without sharing secrets.

OPTIONAL DEVELOPER TESTS (Node.js 22+)
npm ci
node --test tests/token.test.mjs
node --experimental-vm-modules --test tests/room.test.mjs
node tests/live-auth.mjs https://YOUR-SITE.vercel.app
The last command connects two temporary test guests to your deployment
and can count as two MAUs. Run it only against a site you own.
To rebuild the bundled browser SDK after dependency changes:
npm run build:sdk
Commit the resulting files under public/vendor/ before deploying.


3D CONTROLS
Drag horizontally to rotate through 360 degrees. Drag vertically to tilt.
V or the perspective button switches between orbit and first person.
In first person your own avatar is hidden from you but visible to guests.
Scroll to adjust the orbit distance. R restores the stage view.
Q and E turn the camera. WASD and arrow keys move relative to the view.
On touchscreens, drag to look and tap the ground to walk.
WebGL is required. If the 3D scene is unavailable, check graphics
acceleration in Chrome or Edge. A discrete graphics card is not required.

WINDOWS • Same Wi-Fi
1. Extract the entire ZIP. Python 3.11 or later is recommended.
   If needed, get Python from https://www.python.org/downloads/windows/
2. Double-click START.bat. If prompted, allow Python on your private
   home network. Chrome or Edge should open http://localhost:8787
   You can also run python server.py from this folder.
3. Select Invite friends and copy the link including the # and room code.
   If your PC has a VPN or multiple adapters, check ipconfig and replace
   the address in the link with the Wi-Fi adapter's IPv4 address if needed.
4. Leave the terminal open and the laptop awake. Ctrl+C stops the server.
   To reuse the same room, bookmark its full address. Opening the base
   address creates a new room. There is no account or room database.

Plain HTTP on another device cannot normally enable its mic. For friends
outside your Wi-Fi and for voice on phones, use the HTTPS option below.
Do not expose the local Python development server to the public internet.

VERCEL • Online room without leaving your PC on
1. Create an app at https://ably.com/ and copy a server API key with
   publish and subscribe permissions for party:* channels. Keep it secret.
   Only the person hosting needs a Vercel and Ably account.
2. Put the extracted project in a Git repository. Import it at
   https://vercel.com/new and choose the folder containing package.json
   as the project root. Use the Other framework preset, no build command,
   default install command and public as the output directory.
   Include api/, public/, vercel.json and package.json. Do not upload just public/.
3. In the project's environment variables, set ABLY_API_KEY to your key
   for Production. Deploy or redeploy after setting the variable.
4. Open the production HTTPS URL. Wait for "1 online", then Invite friends.
   Test in a private window. If Vercel asks guests to log in, check the
   project's deployment protection and use a public production URL.
   The local and Vercel rooms use separate relays. Use the same full link.
5. This version uses Ably to pass updates between guests. Each browser
   draws its own scene. The site stays available subject to hosting and
   service limits. Empty rooms retain no participants or music.

PLAY
Click your name to change it, choose boy or girl, skin and T-shirt colour.
Walk with WASD, arrows or a click/tap. Your name is gold when muted.
The camera follows your avatar. Walk through the open front to the outside.
Dance, Drink and Talk toggle animations. Click the bar to pick a drink.
The clock follows each device's time. Click the online count for guests.
Muted turns on your mic after permission. Click again to stop capture.
Use headphones. Click the page once if your browser blocks incoming audio.
Voice uses WebRTC peer connections and a public STUN server. Restrictive
networks may need a TURN relay, which is not included. For a custom relay
set window.iceServers before app.js with short-lived ICE server credentials.
Never put a permanent secret in public/. Voice is best for small groups.

BACKGROUND MUSIC
Choose Music and paste an HTTPS audio link ending in .mp3, .ogg, .m4a
or .wav. It must be a public, playable audio file. Only share audio you
have permission to distribute. Anyone in the room can see the URL.
Guests tap Enable music to load external audio. The panel closes while
the music loops. Music lets each guest adjust their own volume or mute.

Alternatively, put a file you own named party.mp3 inside public before
starting the server or deploying. Click Music > Play party.mp3. Vercel
makes the file publicly accessible. Adding it later requires redeploying.
Background audio runs during gameplay. Phones may suspend background
tabs or locked screens. There is no guarantee of sample-accurate sync.

YOUTUBE
Click Music or the stage. Paste a YouTube video URL that allows embedding.
The wall shows an animated visualizer. The floating player loops the video.
Everyone receives the same selection. Late arrivals use elapsed time as
an approximate start point. Autoplay restrictions, ads and buffering can
affect sync. Press play if needed. Pause and volume are per listener.
Close for me hides and stops your player. Music > Rejoin video restores it.
Stop for all clears the track. No audio downloads or songs are bundled.

PRIVACY & LIMITS
Use with trusted friends. Anyone with the link can join, use voice and
change music. Names are unverified. The avatar is saved in local storage.
WebRTC can disclose network addresses to peers. The cloud token endpoint
is intentionally open for guests. Monitor usage and configure rate limits
before distributing widely. No moderation or large-event infrastructure.
The renderer targets 25 fps with a capped WebGL resolution. Video decoding
and each extra voice connection add load. Close the player to save power.
