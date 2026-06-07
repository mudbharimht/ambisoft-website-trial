import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const resend = new Resend(process.env.RESEND_API_KEY);

export async function contactHandler(req, res) {
  try {
    const {
      name,
      business,
      email,
      phone,
      service,
      challenge
    } = req.body;

    const { error } = await supabase
      .from("leads")
      .insert({
        name,
        business,
        email,
        phone,
        service,
        challenge
      });

    if (error) {
      throw error;
    }

    await resend.emails.send({
      from: "AmbiSoft <leads@yourdomain.com>",
      to: ["hello@ambisoft.com.au"],
      subject: `New Lead - ${business}`,
      html: `
        <h2>New Lead</h2>

        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Business:</strong> ${business}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Service:</strong> ${service}</p>

        <hr />

        <p>${challenge}</p>
      `
    });

    await resend.emails.send({
      from: "AmbiSoft <hello@yourdomain.com>",
      to: [email],
      subject: "We've received your enquiry",
      html: `
        <h2>Thanks for contacting AmbiSoft</h2>

        <p>We've received your enquiry and will get back to you within 24 hours.</p>

        <p>Regards,<br/>AmbiSoft</p>
      `
    });

    res.status(200).json({
      success: true
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false
    });
  }
}