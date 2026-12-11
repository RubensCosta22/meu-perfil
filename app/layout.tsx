import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'Rubens Costa | Data Experience',description:'Engenharia de dados, BI e aplicações interativas.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}