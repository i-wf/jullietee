# How to Share Your Local Website

Since your project uses a **local database** (`local.db`), deploying it to a cloud host (like Vercel) would require migrating your database. The easiest way to share it *right now* with your current data is by "tunneling" your localhost to the internet.

Here are the best methods:

## Option 1: LocalTunnel (Quickest, No Signup)
Great for quick sharing without installing new software.

1. **Ensure your app is running**. Open a terminal and keep your app running:
   ```bash
   npm run dev
   ```
2. **Open a NEW terminal window** (keep the first one running).
3. Run this command:
   ```bash
   npx localtunnel --port 3000
   ```
4. You will see a URL like `https://warm-cat-55.loca.lt`.
5. **Share this URL**.
   > **Note:** When your friends open the link, they might see a "Tunnel Password" screen. The "password" is your public IP address. They can find it by Googling "what is my ip" on **YOUR** computer, or usually it's displayed on the screen for them to copy if they are on the same network (rare). 
   > *Actually, simple workaround:* Google "what is my ip" on your computer, copy the IP, and send it to them along with the link.

## Option 2: Ngrok (More Reliable)
If LocalTunnel is slow or buggy, **ngrok** is the industry standard.

1. Sign up for a free account at [ngrok.com](https://ngrok.com/).
2. Download and install ngrok.
3. Connect your account (ngrok will give you a command like `ngrok config add-authtoken ...`).
4. Run:
   ```bash
   ngrok http 3000
   ```
5. Limit is 2 hours per session on free plan.

## Option 3: VS Code Port Forwarding
If you are using VS Code:

1. Look at the bottom panel (Ports / Terminal / Output). Click on **Ports**.
2. You should see "3000" listed.
3. Right-click on Port 3000.
4. Select **Port Visibility** > **Public**.
5. Copy the **Forwarded Address**.
6. Note: This requires you to be signed in to GitHub in VS Code.

## Important Notes
- **Keep your terminal open!** If you close the terminal or stop `npm run dev`, the site goes offline.
- **Database:** Changes your friends make (like registering accounts) will be saved to your local `local.db`.
