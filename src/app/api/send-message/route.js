import { Resend } from 'resend';

const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

export async function POST(req) {
  try {
    const { message, email, article_id } = await req.json();

    if (!message || message.trim() === '') {
      return new Response(
        JSON.stringify({ error: 'Message content cannot be empty.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 1. Log message in Nest PostgreSQL (via FastAPI /api/messages)
    const dbRes = await fetch(`${BACKEND_URL}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message.trim(),
        email: email && email.trim() !== '' ? email.trim() : null,
        article_id: article_id || null,
      }),
    });

    if (!dbRes.ok) {
      const errText = await dbRes.text();
      console.error('Failed to log message to PostgreSQL backend:', errText);
      return new Response(
        JSON.stringify({ error: `Database logging failed: ${errText}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const dbPayload = await dbRes.json();
    const dbData = [dbPayload.data];

    // 2. Dispatch email notification (Secondary - non-blocking)
    const apiKey = process.env.RESEND_API_KEY;
    let emailSent = false;
    let emailId = null;

    if (apiKey && !apiKey.startsWith('re_dummy')) {
      try {
        const resend = new Resend(apiKey);
        const destinationEmail = process.env.CONTACT_EMAIL || 'contact@rohanghalib.com';

        const { data: emailData, error: emailError } = await resend.emails.send({
          from: 'Portfolio Contact <onboarding@resend.dev>',
          to: destinationEmail,
          replyTo: email && email.trim() !== '' ? email.trim() : undefined,
          subject: 'New Message from Portfolio',
          html: `
            <h3>New Contact Form Message</h3>
            ${email && email.trim() !== '' ? `<p><strong>Sender Email:</strong> <a href="mailto:${email}">${email}</a></p>` : '<p><strong>Sender Email:</strong> Not provided (Anonymous)</p>'}
            <p>You have received a new message from your portfolio website:</p>
            <div style="border-left: 4px solid #630000; padding: 0.5rem 1rem; font-style: italic; background-color: #f9f9f9; color: #1b1717; margin: 1.5rem 0;">
              ${message.replace(/\n/g, '<br>')}
            </div>
            <p>Sent at: ${new Date().toLocaleString()}</p>
          `,
        });

        if (emailError) {
          console.warn('Email dispatch failed (non-blocking):', emailError.message);
        } else {
          emailSent = true;
          emailId = emailData.id;
        }
      } catch (err) {
        console.warn('Email dispatch threw an exception (non-blocking):', err.message);
      }
    } else {
      console.log('Skipping email notification: Resend API key is missing or dummy.');
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        messageId: dbData[0]?.id || null, 
        emailSent, 
        emailId 
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Exception inside send-message API route:', err);
    return new Response(
      JSON.stringify({ error: 'An internal server error occurred.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
