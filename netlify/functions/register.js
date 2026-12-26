exports.handler = async function (event) {

    const headers = {
        "Content-Type": "application/json"
    };

    if (event.httpMethod !== "POST") {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({
                success: false,
                message: "Method not allowed"
            })
        };
    }

    try {

        const data = JSON.parse(event.body);

        // Verify CAPTCHA

        const verification = await fetch(
            "https://challenges.cloudflare.com/turnstile/v0/siteverify",
            {
                method: "POST",
                body: new URLSearchParams({
                    secret: process.env.TURNSTILE_SECRET,
                    response: data.captchaToken || ""
                })
            }
        );

        const captcha = await verification.json();

            if ( !captcha.success ||captcha.hostname !== "gurukula-kinnipadavu.netlify.app") 
            {
                 return {
                statusCode: 403,
                headers,
                body: JSON.stringify({
                    success: false,
                    message: "CAPTCHA verification failed"
                })
            };
        }

        delete data.captchaToken;

        // Send data to Google Apps Script

        const response = await fetch(
            process.env.APPS_SCRIPT_URL,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    apiKey: process.env.API_KEY,
                    data: data
                })
            }
        );

        const result = await response.json();

        return {
            statusCode: result.success ? 200 : 400,
            headers,
            body: JSON.stringify(result)
        };

    } catch (error) {

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                message: "Registration failed"
            })
        };
    }
};