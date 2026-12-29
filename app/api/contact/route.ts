import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { buildContactEmail, contactError, type ContactFormData } from '@/lib/site/contact-email';

export async function POST(request: Request) {
  try {
    const body: ContactFormData = await request.json();

    const invalid = contactError(body);
    if (invalid) {
      return NextResponse.json({ error: invalid }, { status: 400 });
    }

    // Initialize Resend
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    // Send email via Resend
    // NOTE: In Resend, you MUST verify your domain (e.g. jainamshah.com) 
    // to send emails from it. If your domain is NOT yet verified, 
    // you should use 'onboarding@resend.dev' for testing.
    const { data, error: resendError } = await resend.emails.send({
      from: 'Contact Form <onboarding@resend.dev>',
      to: ['jainams471@gmail.com'],
      ...buildContactEmail(body),
    });

    if (resendError) {
      console.error('Resend API Error:', resendError);
      throw new Error(`Resend failed: ${resendError.message}`);
    }

    // Log for now (remove in production)
    console.log('Contact form submission sent via Resend:', data);

    return NextResponse.json(
      { message: 'Form submitted successfully', data },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('Contact form error details:', error);
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}


