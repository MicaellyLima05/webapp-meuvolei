export default (req, res) => res.json({ vapid: process.env.VAPID_PUBLIC_KEY || null });
