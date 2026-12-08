import "../globals.css";
import { fontVars } from "../fonts";
export default function RootRedirectLayout({children}:{children:React.ReactNode}){return <html lang="ro" className={fontVars}><body>{children}</body></html>}
