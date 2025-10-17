import React, { useState } from "react";
import Title from "../components/Title";

const FAQ = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });
    const [submitted, setSubmitted] = useState(false);
    const [openIndex, setOpenIndex] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("User Query:", formData);
        setSubmitted(true);
        setFormData({ name: "", email: "", message: "" });
    };

    const toggleIndex = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    const faqData = [
        {
            category: "Clothing",
            questions: [
                { q: "What sizes are available?", a: "We offer sizes XS to XXL. Check product pages for exact availability." },
                { q: "Can I return clothing items?", a: "Yes, clothing can be returned within 30 days if unused with tags attached." },
            ],
        },
        {
            category: "Grocery",
            questions: [
                { q: "How fast is grocery delivery?", a: "Grocery items are delivered within 24-48 hours depending on location." },
                { q: "Are groceries refundable?", a: "Perishable groceries are non-refundable. Non-perishable items can be returned within 7 days." },
            ],
        },
        {
            category: "Other Products",
            questions: [
                { q: "Do you provide warranty on electronics?", a: "Yes, electronics have a standard 1-year warranty. Check product details." },
                { q: "Can I track my order?", a: "Yes! Track all orders from your account dashboard." },
            ],
        },
    ];

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className='text-center text-3xl py-2'>
                <Title text1={'FREQUENTLY'} text2={'ASKED QUESTIONS'} />
            </div>

            {faqData.map((category, catIdx) => (
                <div key={catIdx} className="mb-8">
                    <h2 className="text-2xl font-semibold border-b-2 border-gray-200 pb-2 mb-4">{category.category}</h2>
                    {category.questions.map((item, idx) => (
                        <div key={idx} className="mb-2 border border-gray-200 rounded">
                            <button
                                className="w-full text-left px-4 py-3 font-medium bg-gray-50 hover:bg-gray-100 flex justify-between items-center"
                                onClick={() => toggleIndex(catIdx + "-" + idx)}
                            >
                                {item.q}
                                <span className="ml-2">{openIndex === catIdx + "-" + idx ? "-" : "+"}</span>
                            </button>
                            {openIndex === catIdx + "-" + idx && (
                                <div className="px-4 py-3 bg-white text-gray-700">{item.a}</div>
                            )}
                        </div>
                    ))}
                </div>
            ))}

            <div className="mt-12">
                <h2 className="text-2xl font-semibold mb-4">Still have questions? Contact us!</h2>
                {submitted && <p className="text-green-600 mb-4">Your message has been sent. We'll get back to you soon!</p>}
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input
                        type="text"
                        name="name"
                        placeholder="Your Name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <input
                        type="email"
                        name="email"
                        placeholder="Your Email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <textarea
                        name="message"
                        placeholder="Your Question"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <button
                        type="submit"
                        className="p-3 bg-slate-600 text-white font-semibold rounded hover:bg-slate-800 transition"
                    >
                        Send Message
                    </button>
                </form>
            </div>
        </div>
    );
};

export default FAQ;
