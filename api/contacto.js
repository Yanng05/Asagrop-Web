import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const {
    nombre,
    telefono,
    email,
    regionComuna,
    servicio,
    mensaje,
  } = req.body || {};

  if (!nombre || !telefono || !email || !regionComuna || !servicio || !mensaje) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'El correo electrónico no es válido.' });
  }

  const safe = {
    nombre: escapeHtml(nombre),
    telefono: escapeHtml(telefono),
    email: escapeHtml(email),
    regionComuna: escapeHtml(regionComuna),
    servicio: escapeHtml(servicio),
    mensaje: escapeHtml(mensaje).replaceAll('\n', '<br />'),
  };

  try {
    const { error } = await resend.emails.send({
      from: 'Asesoría Agropecuaria <contacto@asagrop.cl>',
      to: ['contacto@asagrop.cl', 'rodrigobarratarres@gmail.com'],
      replyTo: email,
      subject: `Nuevo contacto de ${nombre} - ${servicio}`,
      html: `
        <h2>Nuevo mensaje desde el sitio web</h2>
        <p><strong>Nombre:</strong> ${safe.nombre}</p>
        <p><strong>Teléfono:</strong> ${safe.telefono}</p>
        <p><strong>Email:</strong> ${safe.email}</p>
        <p><strong>Región / Comuna:</strong> ${safe.regionComuna}</p>
        <p><strong>Servicio:</strong> ${safe.servicio}</p>
        <p><strong>Mensaje:</strong></p>
        <p>${safe.mensaje}</p>
      `,
    });

    if (error) {
      console.error(error);
      return res.status(500).json({ error: 'No se pudo enviar el correo.' });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo enviar el correo.' });
  }
}
