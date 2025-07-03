import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Car, Clock, Shield, DollarSign, Headphones } from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-light-bg">
      {/* Hero Section */}
      <section className="gradient-primary text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-6">
                Your Trusted Partner for Every Errand
              </h1>
              <p className="text-xl mb-8 text-blue-100">
                Connect with verified local service providers. From car detailing to grocery runs, we've got you covered.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/booking">
                  <Button className="bg-white text-primary px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-50">
                    Book a Service
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button variant="outline" className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-primary">
                    Become a Vendor
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block">
              <img 
                src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
                alt="Professional car detailing service" 
                className="rounded-xl shadow-2xl w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Service Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Available Services</h2>
            <p className="text-xl text-gray-600">Currently featuring car detailing, with more services coming soon</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-light-bg hover:shadow-lg transition-shadow cursor-pointer border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mr-4">
                    <Car className="text-white text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Car Detailing</h3>
                </div>
                <p className="text-gray-600 mb-4">Professional car cleaning and detailing services at your location</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Starting from ₦5,000</span>
                  <Link href="/booking">
                    <Button className="text-primary font-medium hover:text-blue-700">
                      Book Now →
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            
            {/* Coming Soon Services */}
            <Card className="bg-gray-50 border border-gray-200 opacity-75">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gray-300 rounded-lg flex items-center justify-center mr-4">
                    <i className="fas fa-broom text-gray-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-700">Cleaning Services</h3>
                </div>
                <p className="text-gray-500 mb-4">Home and office cleaning services</p>
                <span className="text-sm text-gray-400">Coming Soon</span>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-50 border border-gray-200 opacity-75">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gray-300 rounded-lg flex items-center justify-center mr-4">
                    <i className="fas fa-shopping-cart text-gray-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-700">Grocery Shopping</h3>
                </div>
                <p className="text-gray-500 mb-4">Personal shopping and grocery delivery</p>
                <span className="text-sm text-gray-400">Coming Soon</span>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-light-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How ErrandX Works</h2>
            <p className="text-xl text-gray-600">Simple, fast, and reliable service booking</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-map-marker-alt text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">1. Choose Your Location</h3>
              <p className="text-gray-600">Enter your address or use GPS to find service providers near you</p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-search text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">2. Select a Provider</h3>
              <p className="text-gray-600">Browse verified vendors, compare prices, and read reviews</p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-calendar-check text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">3. Book & Relax</h3>
              <p className="text-gray-600">Schedule your service and track progress in real-time</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose ErrandX?</h2>
            <p className="text-xl text-gray-600">Your trusted partner for all service needs</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-4">
                  <Shield className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Verified Vendors</h3>
                <p className="text-gray-600 text-sm">All service providers are thoroughly vetted and verified</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mb-4">
                  <Clock className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Response</h3>
                <p className="text-gray-600 text-sm">Get connected with nearby vendors in minutes</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center mb-4">
                  <DollarSign className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Fair Pricing</h3>
                <p className="text-gray-600 text-sm">Transparent pricing with no hidden fees</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
                  <Headphones className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 Support</h3>
                <p className="text-gray-600 text-sm">Round-the-clock customer support for your peace of mind</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">ErrandX</h3>
              <p className="text-gray-400 mb-4">Your trusted partner for every errand and service need.</p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white">
                  <i className="fab fa-facebook"></i>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <i className="fab fa-instagram"></i>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">For Customers</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Book a Service</a></li>
                <li><a href="#" className="hover:text-white">Track Your Order</a></li>
                <li><a href="#" className="hover:text-white">Service History</a></li>
                <li><a href="#" className="hover:text-white">Support</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">For Vendors</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Become a Vendor</a></li>
                <li><a href="#" className="hover:text-white">Vendor Dashboard</a></li>
                <li><a href="#" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">Resources</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ErrandX. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
