// [kiran] Nodemailer utility sending HTML invoices to the business inbox
import nodemailer from 'nodemailer';

// Configure the Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // true for 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send invoice email to both customer and business
 * @param {Object} order - The verified order object from database
 */
export const sendInvoiceEmail = async (order) => {
  const { customerName, phone, address, pincode, items, subtotal, razorpayOrderId, razorpayPaymentId } = order;

  // Format order items into HTML table rows
  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.weight}</td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.qty}</td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">₹${item.price}</td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">₹${item.price * item.qty}</td>
    </tr>
  `).join('');

  // Professional Invoice Template
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border-radius: 8px; overflow: hidden;">
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #d32f2f, #f57c00); color: white; padding: 25px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">⭐ सुप्रसिद्ध RK मसाले ⭐</h1>
        <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">अस्सल कोल्हापुरी चव - जयसिंगपूर, कोल्हापूर</p>
      </div>

      <!-- Invoice Content -->
      <div style="padding: 20px;">
        <div style="text-align: right; margin-bottom: 20px;">
          <h2 style="margin: 0; color: #f57c00;">INVOICE</h2>
          <p style="margin: 2px 0; font-size: 12px; color: #777;">Order ID: ${razorpayOrderId}</p>
          <p style="margin: 2px 0; font-size: 12px; color: #777;">Payment ID: ${razorpayPaymentId}</p>
          <p style="margin: 2px 0; font-size: 12px; color: #777;">Date: ${new Date().toLocaleDateString('en-IN')}</p>
        </div>

        <!-- Customer details -->
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin-bottom: 20px; border-left: 4px solid #f57c00;">
          <h3 style="margin-top: 0; color: #333; font-size: 16px;">Delivery Address:</h3>
          <p style="margin: 4px 0;"><strong>Name:</strong> ${customerName}</p>
          <p style="margin: 4px 0;"><strong>Phone:</strong> ${phone}</p>
          <p style="margin: 4px 0;"><strong>Address:</strong> ${address}</p>
          <p style="margin: 4px 0;"><strong>Pincode:</strong> ${pincode}</p>
        </div>

        <!-- Order Items -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background-color: #f2f2f2; font-weight: bold; color: #555;">
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Spice Item</th>
              <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd;">Weight</th>
              <th style="padding: 10px; text-align: center; border-bottom: 2px solid #ddd;">Qty</th>
              <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Price</th>
              <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <!-- Totals -->
        <div style="text-align: right; font-size: 16px; margin-top: 10px; padding-top: 10px; border-top: 2px solid #eee;">
          <p style="margin: 5px 0;"><strong>Grand Total:</strong> <span style="color: #d32f2f; font-size: 20px; font-weight: bold;">₹${subtotal}</span></p>
        </div>

        <!-- Slogan & Courier Notice -->
        <div style="text-align: center; margin: 30px 0 15px 0; border-top: 1px dashed #ddd; padding-top: 15px;">
          <p style="margin: 5px 0; font-style: italic; color: #f57c00; font-weight: bold;">"एकदा वापरा… कायम RK च मागा!"</p>
          <p style="margin: 5px 0; font-size: 12px; color: #777;">🚚 Your order will be dispatched via courier shortly.</p>
        </div>
      </div>

      <!-- Footer -->
      <div style="background-color: #f2f2f2; color: #666; padding: 15px; text-align: center; font-size: 12px; border-top: 1px solid #eee;">
        <p style="margin: 5px 0;">If you have any questions, feel free to contact us:</p>
        <p style="margin: 5px 0; font-weight: bold;">📞 Phone/WhatsApp: 9763354823 | 📧 Email: kiran12kurhade@gmail.com</p>
        <p style="margin: 10px 0 0 0; color: #999;">&copy; ${new Date().getFullYear()} RK Masale. All rights reserved.</p>
      </div>
    </div>
  `;

  // Send to Customer & Copy to Business
  const mailOptions = {
    from: `"RK Masale" <${process.env.SMTP_USER}>`,
    to: [process.env.SMTP_USER, order.phone.includes('@') ? order.phone : null].filter(Boolean), // If phone is email (fallback) or we send to SMTP_USER + customer's email if collected.
    subject: `⭐ Order Confirmed - RK Masale (Amt: ₹${subtotal})`,
    html: emailHtml
  };

  // Note: Since checkout only collects phone, we send to the business email SMTP_USER.
  // We can also allow customers to receive it if they provide email, but standard checkout asks for name, phone, address, pincode.
  // So we send this confirmation invoice to process.env.SMTP_USER (kiran12kurhade@gmail.com) so the business owner gets instant notified of the order,
  // and we also send it to any customer email if we want to add an optional email field. Let's make sure it sends to business owner.
  
  // We'll set the primary destination to SMTP_USER.
  mailOptions.to = process.env.SMTP_USER;

  await transporter.sendMail(mailOptions);
};
