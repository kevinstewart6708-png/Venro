import SiteHeader from "@/components/site-header";
import ContactChatLink from "@/components/contact-chat-link";

export default function Contact(){
  return <>
    <SiteHeader />
    <main className="shell section contact-page">
      <div className="eyebrow" style={{marginTop:80}}>CONTACT</div>
      <h1 className="serif about-title">We're <i>here.</i></h1>
      <p className="about-lede">Questions about an order or a piece? Chat with our team.</p>
      <div className="contact-methods">
        <ContactChatLink label="VÉNRO CUSTOMER CARE" detail="Chat with us" />
      </div>
    </main>
  </>;
}
