export function Arrow() {
  return <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
    <polyline points="5,5 19,5 19,19" /><line x1="4" y1="20" x2="19" y2="5"/>
  </svg>;
}

export function Contacts() {
  return <footer id="contato" aria-label="Contatos">
    <a href="https://www.linkedin.com/in/rubens-hcosta/">LinkedIn <Arrow/></a>
    <a href="https://github.com/RubensCosta22">GitHub <Arrow/></a>
  </footer>;
}
