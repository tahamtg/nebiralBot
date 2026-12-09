import EnterAccount from "./account";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return <EnterAccount />
  
}