import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const KNOT_ENVIRONMENT = process.env.KNOT_ENVIRONMENT || 'development';

const corsOptions = {
    origin: NODE_ENV === 'production' 
        ? process.env.ALLOWED_ORIGINS?.split(',') || ['https://yourdomain.com']
        : '*',
    credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));

app.post('/api/session/create', async (req, res) => {
    const { external_user_id, type, card_id, phone_number, email } = req.body;

    if (!external_user_id || !type) {
        return res.status(400).json({
            error: 'Missing required fields: external_user_id and type'
        });
    }

    if (type === 'card_switcher' && !card_id) {
        return res.status(400).json({
            error: 'card_id is required for card_switcher type'
        });
    }

    try {
        const clientId = process.env.KNOT_CLIENT_ID;
        const secret = process.env.KNOT_SECRET;

        if (!clientId || !secret) {
            return res.status(500).json({
                error: 'Server configuration error: Missing KNOT_CLIENT_ID or KNOT_SECRET'
            });
        }

        const credentials = Buffer.from(`${clientId}:${secret}`).toString('base64');
        const baseUrl = KNOT_ENVIRONMENT === 'production' 
            ? 'https://api.knotapi.com' 
            : 'https://development.knotapi.com';
        const apiUrl = `${baseUrl}/session/create`;

        const requestBody = {
            external_user_id,
            type,
        };

        if (card_id) requestBody.card_id = card_id;
        if (phone_number) requestBody.phone_number = phone_number;
        if (email) requestBody.email = email;

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${credentials}`,
            },
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Knot API error:', response.status, errorText);
            try {
                const errorData = JSON.parse(errorText);
                return res.status(response.status).json(errorData);
            } catch {
                return res.status(response.status).json({
                    error: 'API request failed',
                    message: errorText
                });
            }
        }

        const data = await response.json();
        res.json({ session_id: data.session });

    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({
            error: 'Failed to create session',
            message: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});

