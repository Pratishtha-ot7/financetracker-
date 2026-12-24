// While building, emails are printed in the Terminal. Add a real email service before launch.
export async function sendEmail(to: string, subject: string, link: string) {
  if (process.env.NODE_ENV === "production" && process.env.PRINT_EMAILS !== "true") {
    // Never write reset links to a live server's logs.
    throw new Error("No email service is set up yet.");
  }
  console.log(`\n--- Email to ${to}: ${subject} ---\n${link}\n`);
}
