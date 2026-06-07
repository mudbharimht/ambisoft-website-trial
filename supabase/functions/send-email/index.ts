import { Resend } from "resend";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

Deno.serve(async (req) => {
  const data = await req.json();

  const { name, email, business, phone, service, challenge } = data;

  await resend.emails.send({
    from: "Your Site <onboarding@resend.dev>",
    to: ["your-email@gmail.com"],
    subject: "New Lead Received",
    html: `
      <h2>New Lead</h2>
      <p><b>Name:</b> ${name}</p>
      <p><b>Business:</b> ${business}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Phone:</b> ${phone}</p>
      <p><b>Service:</b> ${service}</p>
      <p><b>Challenge:</b> ${challenge}</p>
    `,
  });

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });
});