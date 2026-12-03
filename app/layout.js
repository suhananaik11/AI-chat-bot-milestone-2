import "./globals.css";

export const metadata = {
  title: "MindMate AI | Your AI Study & Life Assistant",
  description: "A helpful AI chatbot for learning, ideas and everyday questions."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
