import React, { useState } from 'react';
import Title from '../components/Title';
import { assets } from '../assets/frontend_assets/asset';
import NewsletterBox from '../components/NewsletterBox';

// Brands data
const brandsData = [
  {
    category: 'ANANYA BOUTIQUE',
    description:
      'A premium clothing brand offering high-quality fashion wear for all seasons. Known for style, comfort, and sustainability.',
    images: [
      assets.about_img,
      assets.about_img,
      assets.about_img,
    ],
  },
  {
    category: 'JAGRADTI',
    description:
      'Trendy and affordable fashion brand for everyday wear. Perfect for casual and formal occasions.',
    images: [
      assets.about_img,
      assets.about_img,
      assets.about_img,
      assets.about_img,
    ],
  },
  {
    category: 'STORIAA',
    description:
      'Luxury clothing brand offering elegant designs and exclusive collections.',
    images: [
      assets.about_img,
      assets.about_img,
      assets.about_img,
    ],
  },
  {
    category: 'KRISHNI',
    description:
      'Providing fresh, pesticide-free, and high-quality grocery products for your daily needs.',
    images: [
      assets.about_img,
      assets.about_img,
      assets.about_img,
    ],
  },
  {
    category: 'Other Products',
    description:
      'A diverse range of products including accessories, home essentials, and more.',
    images: [
      assets.about_img,
      assets.about_img,
      assets.about_img,
    ],
  },
];

const About = () => {
  const [modalImage, setModalImage] = useState(null);

  return (
    <div className="px-6 md:px-15 md:py-6">

      {/* Page Heading */}
      <div className="text-3xl md:text-4xl text-center font-bold mb-10">
        <Title text1="ABOUT" text2="US" />
      </div>

      {/* About Story Section */}
      <div className="flex flex-col md:flex-row items-center gap-12 mb-16">
        <img
          className="w-full md:w-1/2 rounded-lg shadow-lg"
          src={assets.about_img}
          alt="About us"
        />
        <div className="md:w-1/2 flex flex-col gap-6 text-gray-700">
          <p>
            At our core, we are driven by passion and creativity. We strive to
            deliver quality and innovation that inspires and empowers our
            customers. Our team is committed to making a meaningful impact
            through every project we undertake.
          </p>
          <p>
            With years of experience and a focus on excellence, we continuously
            evolve to meet the dynamic needs of our audience while staying true
            to our mission and values.
          </p>
          <div>
            <b className="text-gray-800 text-lg">Our Mission</b>
            <p className="mt-2 text-gray-600">
              To provide top-notch solutions with creativity, reliability, and
              a customer-first approach, ensuring the best experience for our
              clients and partners.
            </p>
          </div>
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="text-2xl md:text-3xl text-center font-semibold mb-8">
        <Title text1="WHY" text2="CHOOSE US" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <div className="border rounded-lg p-8 hover:shadow-xl transition duration-300 bg-white">
          <b className="text-lg">Quality Assurance</b>
          <p className="text-gray-500 mt-2">
            We maintain the highest standards in everything we do, ensuring
            superior products and services for our clients.
          </p>
        </div>
        <div className="border rounded-lg p-8 hover:shadow-xl transition duration-300 bg-white">
          <b className="text-lg">Convenience</b>
          <p className="text-gray-500 mt-2">
            Our solutions are designed to make your life easier, providing
            seamless and intuitive experiences.
          </p>
        </div>
        <div className="border rounded-lg p-8 hover:shadow-xl transition duration-300 bg-white">
          <b className="text-lg">Exceptional Customer Service</b>
          <p className="text-gray-500 mt-2">
            Our team is always ready to support you, ensuring your needs are
            met with care and professionalism.
          </p>
        </div>
      </div>

      {/* Brands / Categories Section */}
      <div className="text-2xl md:text-3xl text-center font-semibold mb-8">
        <Title text1="OUR" text2="BRANDS" />
      </div>

      <div className="flex flex-col gap-12 mb-16">
        {brandsData.map((brand, idx) => (
          <div key={idx} className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl md:text-2xl font-bold mb-4 text-gray-800">
              {brand.category}
            </h3>
            <p className="text-gray-600 mb-4">{brand.description}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {brand.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${brand.category} ${i + 1}`}
                  className="rounded-lg object-cover w-full h-40 md:h-48 cursor-pointer hover:scale-105 transition-transform duration-300"
                  onClick={() => setModalImage(img)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
          onClick={() => setModalImage(null)}
        >
          <img
            src={modalImage}
            alt="Modal view"
            className="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"
          />
        </div>
      )}

      {/* Newsletter / Call to Action */}
      <NewsletterBox />

    </div>
  );
};

export default About;

