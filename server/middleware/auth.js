import { getAuth, clerkClient } from "@clerk/express"
import { sql } from "../config/db.js"

export const protect = async (req, res, next) => {
    const auth = getAuth(req)
    const { userId } = auth

    if (!userId) {
        return res.status(401).json({ error: "Not authorized, authentication required" })
    }

    req.user = { id: userId }
    const plan = auth.has({ plan: "premium" }) ? "premium" : "free"

    const users = await sql`SELECT plan FROM users WHERE id = ${userId}`
    console.log("Clerk plan:", plan, "| DB row:", users[0] || "NOT FOUND")

    if (users.length === 0) {
        const user = await clerkClient.users.getUser(userId)
        const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || "User"
        const email = user.primaryEmailAddress?.emailAddress || ""

        await sql`
            INSERT INTO users (id, name, email, image, plan)
            VALUES (${userId}, ${name}, ${email}, ${user.imageUrl}, ${plan})
            ON CONFLICT (id) DO UPDATE SET plan = EXCLUDED.plan`
    } else if (users[0].plan !== plan) {
        await sql`UPDATE users SET plan = ${plan} WHERE id = ${userId}`
    }

    next()
}