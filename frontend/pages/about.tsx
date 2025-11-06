import React from "react";
import { Zap, Shield, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-primary py-10 sm:py-20 px-4 relative">
        <img
          className="absolute object-cover z-0 opacity-35 left-0 w-full top-0 h-full"
          src="/pattern.png"
          alt=""
        />
        <div className="relative z-40 max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-center text-white">
            Welcome to MinCykel
          </h1>
          <p className="text-xl md:text-2xl text-center text-green-100 max-w-3xl mx-auto">
            The only bike register, and private leasing and rental platform. 
            Adding value to your bike, creating safety, promoting sustainable 
            transportation and making cycling accessible to everyone.
          </p>
        </div>
      </section>

      {/* Who We Are Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">Who We Are</h2>
          </div>
          <div className="bg-white rounded-lg shadow-md p-8">
            <p className="text-lg text-gray-700 leading-relaxed mb-4">
              MinCykel was founded with a vision to revolutionize urban mobility by 
              providing flexible and affordable bike leasing and rental options. We 
              understand the diverse needs of our customers and strive to offer solutions 
              that cater to every lifestyle.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed">
              From high-quality city bikes and e-bikes to rugged mountain bikes and 
              stylish cruisers, our extensive fleet is designed to meet all your cycling 
              needs. Whether you're a daily commuter, holiday adventurer, or someone 
              looking to explore new places on two wheels, we've got you covered.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">Our Mission</h2>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-md p-8">
            <p className="text-lg text-gray-800 leading-relaxed mb-4">
              At MinCykel, we are committed to:
            </p>
            <ul className="space-y-4 text-lg text-gray-700">
              <li className="flex items-start gap-3">
                <span className="text-green-600 font-bold">•</span>
                <span><strong>Adding Value:</strong> Maximizing the value of your bike investment through our rental platform</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-600 font-bold">•</span>
                <span><strong>Creating Safety:</strong> Ensuring secure transactions and bike protection for both owners and renters</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-600 font-bold">•</span>
                <span><strong>Promoting Sustainability:</strong> Encouraging eco-friendly transportation alternatives</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-600 font-bold">•</span>
                <span><strong>Making Cycling Accessible:</strong> Providing affordable and convenient bike access to everyone</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">What We Offer</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {/* Flexible Leasing Plans */}
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="h-8 w-8 text-green-600" />
                <h3 className="text-xl font-semibold">Flexible Leasing Plans</h3>
              </div>
              <p className="text-gray-600">
                Choose from a variety of leasing options tailored to fit your schedule 
                and budget. Whether you need a bike for a month, a season, or a year, 
                our flexible plans ensure you have the perfect ride for as long as you need it.
              </p>
            </div>

            {/* Convenient Rentals */}
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="h-8 w-8 text-green-600" />
                <h3 className="text-xl font-semibold">Convenient Rentals</h3>
              </div>
              <p className="text-gray-600">
                Planning a short-term trip or want to explore a new city? Our rental 
                services provide a hassle-free way to get on the road quickly. Rent by 
                the hour, day, or week and enjoy the convenience of our well-maintained bikes.
              </p>
            </div>

            {/* Comprehensive Services */}
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="h-8 w-8 text-green-600" />
                <h3 className="text-xl font-semibold">Comprehensive Services</h3>
              </div>
              <p className="text-gray-600">
                Our commitment doesn't end with leasing and rentals. We offer comprehensive 
                maintenance and support services to ensure your bike remains in top condition. 
                Plus, our user-friendly platform makes it easy to manage your rental or lease.
              </p>
            </div>
          </div>

          {/* Additional Features */}
          <div className="mt-12 bg-white rounded-lg shadow-md p-8">
            <h3 className="text-2xl font-semibold mb-6">Additional Features</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <MapPin className="h-6 w-6 text-green-600 mt-1" />
                <div>
                  <h4 className="font-semibold mb-2">Location-Based Search</h4>
                  <p className="text-gray-600">
                    Find bikes near you with our advanced location search and filtering system.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Shield className="h-6 w-6 text-green-600 mt-1" />
                <div>
                  <h4 className="font-semibold mb-2">Secure Transactions</h4>
                  <p className="text-gray-600">
                    All transactions are protected with secure payment processing and insurance coverage.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Clock className="h-6 w-6 text-green-600 mt-1" />
                <div>
                  <h4 className="font-semibold mb-2">Instant Booking</h4>
                  <p className="text-gray-600">
                    Some bikes offer instant booking for immediate availability and convenience.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Wide Variety</h4>
                  <p className="text-gray-600">
                    From city bikes to e-bikes, mountain bikes to cargo bikes - we have it all.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-green-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-green-100 mb-8">
            Join MinCykel today and start your cycling journey!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/search">
              <Button size="lg" className="bg-white text-green-600 hover:bg-green-50">
                Browse Bikes
              </Button>
            </Link>
            <Link href="/list-bike">
              <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-green-700 hover:text-white bg-transparent">
                List Your Bike
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

