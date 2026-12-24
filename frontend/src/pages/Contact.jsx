import { useState } from "react";
import { api } from "../api";
import { useApp } from "../context.jsx";

export default function Contact() {
  const { toast } = useApp();
  const empty = { name: "", email: "", message: "" };
  const [form, setForm] = useState(empty);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function send() {
    try {
      await api("/contact", { method: "POST", body: form });
      setForm(empty);
      toast("Message sent. We will contact you soon!");
    } catch (error) {
      toast(error.message);
    }
  }

  return (
    <div className="container my-4" style={{ maxWidth: 600 }}>
      <h2>Contact Us</h2>
      <input name="name" className="form-control mb-2" placeholder="Your name" value={form.name} onChange={change} />
      <input name="email" className="form-control mb-2" placeholder="Your email" value={form.email} onChange={change} />
      <textarea name="message" className="form-control mb-2" rows="4" placeholder="Your message" value={form.message} onChange={change}></textarea>
      <button className="btn btn-orange" onClick={send}>Send Message</button>
    </div>
  );
}
