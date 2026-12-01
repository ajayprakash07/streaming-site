import { Worker, Job } from "bullmq";

interface EmailJobData {
  email: string;
}

const sendEmail = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 3000);
  });

const worker = new Worker<EmailJobData>(
  "email-queue",
  async (job: Job<EmailJobData>) => {
    console.log(`msg recieved : ${job.id}`);
    console.log(`Sending email to ${job.data.email}`);
    await sendEmail();
    console.log("Email send Successfully");
    console.log("----------------------")
  },
  {
    connection: {
      host: "localhost",
      port: 6379,
    },
  }
);

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});