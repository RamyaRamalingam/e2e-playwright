import { ImapFlow } from "imapflow";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { simpleParser } = require('mailparser') as { simpleParser: (...args: any[]) => Promise<any> };

export interface gmailCredentials {
  user: string;
  pass: string;
}

export async function getLatestUnreadOrderEmail(
  subjectKeyword: string,
  orderNumber: string,
  credentials: gmailCredentials,
) {
  const client = new ImapFlow({
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    auth: {
      user: credentials.user,
      pass: credentials.pass,
    },
    logger: false,
    greetingTimeout: 60000, // increase from 16s
  });

  await client.connect();
  await client.mailboxOpen("INBOX");

  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate());

  const messageIds = await client.search(
    {
      seen: false, // UNSEEN
      since: sinceDate,
    },
    { uid: true },
  );
  let found = false;

  if (Array.isArray(messageIds)) {
    for (let msgId of messageIds.reverse()) {
      let { content } = await client.download(msgId, undefined, { uid: true });

      if (!content) continue; // skip if no body

      let parsed = await simpleParser(content);

      if (parsed.subject?.includes(subjectKeyword)) {
        const bodyHtml = parsed.html || "";
        const bodyText = parsed.text || "";

        if (bodyHtml.includes(orderNumber) || bodyText.includes(orderNumber)) {
          console.log("Order found:", orderNumber);

          await client.logout();
          return {
            orderNumber,
            subject: parsed.subject,
            from: parsed.from?.text,
            htmlBody: bodyHtml,
          };
        }
      }
    }

    if (!found) console.log("Order not found in recent unseen emails");
    await client.logout();
    // return null;
    throw new Error(
      `No unread email found with containing order ${orderNumber}`,
    );
  }
}

export async function checkForPdfAttachment(
  subjectKeyword: string,
  orderNumber: string,
  credentials: gmailCredentials,
): Promise<
  | boolean
  | {
      orderNumber: string;
      subject: any;
      from: any;
      htmlBody: any;
      hasPdf: boolean;
    }
> {
  const client = new ImapFlow({
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    auth: {
      user: credentials.user,
      pass: credentials.pass,
    },
    logger: false,
    greetingTimeout: 60000, // increase from 16s
  });
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate());

  await client.connect();
  await client.mailboxOpen("INBOX");

  const messageIds = await client.search({
    seen: false, // only unread
    since: sinceDate,
  });

  console.log("Candidate unread emails:", messageIds);

  if (!Array.isArray(messageIds) || messageIds.length === 0) {
    await client.logout();
    return false;
  }

  let foundPdfEmails: any[] = [];

  for (let msgId of messageIds) {
    let { content } = await client.download(msgId);
    let parsed = await simpleParser(content);

    // Check if this email has a PDF attachment
    const pdfAttachments = parsed.attachments?.filter(
      (att: { contentType: string }) => att.contentType === "application/pdf",
    );

    if (pdfAttachments && pdfAttachments.length > 0) {
      foundPdfEmails.push({ parsed, pdfAttachments });
    }
  }

  if (foundPdfEmails.length === 0) {
    console.log("No unread emails with PDF attachments today.");
    await client.logout();
    throw new Error(
      `No unread email found with PDF attachment containing order ${orderNumber}`,
    );
    return false;
  }

  // Now filter by order number
  for (let email of foundPdfEmails) {
    const { parsed } = email;

    if (
      parsed.subject?.includes(subjectKeyword) &&
      (parsed.html?.includes(orderNumber) || parsed.text?.includes(orderNumber))
    ) {
      console.log("Matching order found:", orderNumber);

      await client.logout();
      return {
        orderNumber,
        subject: parsed.subject,
        from: parsed.from?.text,
        htmlBody: parsed.html || parsed.text,
        hasPdf: true,
      };
    }
  }

  console.log("No matching order found in unread PDF emails.");
  await client.logout();
  throw new Error(
    `No unread email found with PDF attachment containing order ${orderNumber}`,
  );
  return false;
}

export async function getRegistrationRequestMail(
  subjectKeyword: string,
  toAddress: string,
  credentials: gmailCredentials,
) {
  const client = new ImapFlow({
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    auth: {
      user: credentials.user,
      pass: credentials.pass,
    },
    logger: false,
  });

  await client.connect();
  await client.mailboxOpen("INBOX");

  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate());

  const messageIds = await client.search(
    {
      seen: false,
      since: sinceDate,
    },
    { uid: true },
  );
  let found = false;

  if (Array.isArray(messageIds)) {
    for (let msgId of messageIds.reverse()) {
      let { content } = await client.download(msgId, undefined, { uid: true });

      if (!content) continue; // skip if no body

      let parsed = await simpleParser(content);

      if (parsed.subject?.includes(subjectKeyword)) {
        const bodyHtml = parsed.html || "";
        const bodyText = parsed.text || "";

        await client.logout();
        return {
          subject: parsed.subject,
          to: toAddress,
          from: parsed.from?.text,
          htmlBody: bodyHtml,
          textBody: bodyText,
        };
      }
    }
  }

  if (!found)
    throw new Error(
      `Confirm Email not found in recent unseen emails for ${toAddress}`,
    );
  await client.logout();
  return null;
}
