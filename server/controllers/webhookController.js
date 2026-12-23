import {verifyWebhook} from "@clerk/express/webhooks"
import { sql } from "../config/db.js"

export const handleClerkWebhook = async (req, res) => {
    try{
        const evt = await verifyWebhook(req)
        const eventType = evt.type
        const data = evt.data
        switch (eventType){
            case "user.created": {
                const userId = data.id
                const primaryEmail = data.email_addresses?.find(e => e.id === data.primary_email_address_id)?.email_address || ""
                const name = `${data.first_name || "User"} ${data.last_name || ""}`.trim()
                const image = data.image_url || ""
                const plan = "free"
                await sql `INSERT INTO users (id, name, email, image, plan)
                            VALUES (${userId}, ${name}, ${primaryEmail}, ${image}, ${plan})
                            ON CONFLICT (id) DO UPDATE SET
                            id = EXCLUDED.id,
                            email = COALESCE(NULLIF(EXCLUDED.email, ''), users.email),
                            name = EXCLUDED.name,
                            image = EXCLUDED.image,
                            plan = EXCLUDED.plan,
                            updated_at = NOW()`;
                            break
            }
            case "user.updated": {
                const userId = data.id
                const primaryEmail = data.email_addresses?.find(e => e.id === data.primary_email_address_id)?.email_address || ""
                const name = `${data.first_name || "User"} ${data.last_name}`
                const image = data.image_url || ""            
                await sql `INSERT INTO users (id, name, email, image)
                            VALUES (${userId}, ${name}, ${primaryEmail}, ${image})
                            ON CONFLICT (id) DO UPDATE SET
                            id = EXCLUDED.id,          
                            email = COALESCE(NULLIF(EXCLUDED.email, ''), users.email),                  
                            name = EXCLUDED.name,
                            image = EXCLUDED.image,
                            updated_at = NOW()`;
                            break
            }
            case "user.deleted":{
                const userId = data.id
                if(userId){
                    await sql `DELETE FROM users WHERE id = ${userId}`
                }
                break
            }
            case "user.merged": {
                const keptId = data.user?.id
                const deletedId = data.deleted_user?.id

                if (keptId && deletedId) {
                    // Move your own app data from the old user to the kept one first.
                    // Replace "projects" with whatever tables reference users.id:
                    // await sql`UPDATE projects SET user_id = ${keptId} WHERE user_id = ${deletedId}`

                    await sql`DELETE FROM users WHERE id = ${deletedId}`
                }
                break
            }
            default:
                console.log(`Unhandled Clerk webhook event type: ${eventType}`)
        }
        return res.status(200).json({success: true, eventType})
    }catch(err){
        console.error("Error verifying Clerk webhook:", err.message || err)
        return res.status(400).json({error: "Webhook verification failed:"+ (err.message || err)})
    }
}