import axios from 'axios';
import Twilio from 'twilio';

export async function sendSMS(phoneNumbers, message) {
  if (!Array.isArray(phoneNumbers)) phoneNumbers = [phoneNumbers];
  const provider = (process.env.SMS_PROVIDER || 'fast2sms').toLowerCase();

  if (provider === 'fast2sms') {
    // Fast2SMS bulk via v2 endpoint
    const apiKey = process.env.FAST2SMS_API_KEY;
    if (!apiKey) {
      console.warn('FAST2SMS_API_KEY is not set. Skipping SMS sending.');
      return { skipped: true };
    }
    const payload = {
      route: 'v3',
      sender_id: 'TXTIND',
      message: message,
      language: 'english',
      numbers: phoneNumbers.join(',')
    };
    try {
      await axios.post('https://www.fast2sms.com/dev/bulkV2', payload, {
        headers: {
          authorization: apiKey,
          'Content-Type': 'application/json'
        }
      });
      return { success: true };
    } catch (e) {
      console.error('Fast2SMS error', e.response?.data || e.message);
      return { success: false, error: e.message };
    }
  }

  if (provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;
    if (!sid || !token || !from) {
      console.warn('Twilio credentials not set. Skipping SMS sending.');
      return { skipped: true };
    }
    const client = Twilio(sid, token);
    try {
      await Promise.all(
        phoneNumbers.map((to) => client.messages.create({ body: message, from, to }))
      );
      return { success: true };
    } catch (e) {
      console.error('Twilio error', e.message);
      return { success: false, error: e.message };
    }
  }

  console.warn(`Unknown SMS provider: ${provider}. Skipping SMS.`);
  return { skipped: true };
}
