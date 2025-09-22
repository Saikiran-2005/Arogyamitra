import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  FileText, 
  Shield, 
  Lock, 
  Users, 
  Stethoscope, 
  Search, 
  Upload, 
  CheckCircle,
  ArrowRight,
  Globe,
  Heart,
  Zap
} from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: Shield,
      title: "Secure & Encrypted",
      description: "Military-grade encryption ensures your medical data is protected and private."
    },
    {
      icon: Lock,
      title: "Privacy First",
      description: "Complete control over who can access your medical documents and when."
    },
    {
      icon: Users,
      title: "Multi-Role Access",
      description: "Seamless collaboration between migrants, doctors, and government officials."
    },
    {
      icon: Stethoscope,
      title: "Healthcare Focused",
      description: "Designed specifically for migrant worker healthcare management."
    },
    {
      icon: Search,
      title: "Quick Search",
      description: "Find patient records and medical history in seconds."
    },
    {
      icon: Upload,
      title: "Easy Upload",
      description: "Simple document upload with automatic categorization and storage."
    }
  ];



  return (
    <div className="min-h-screen landing-bg">
      {/* Navigation */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 w-full z-50 bg-gradient-to-r from-[#1e3c72]/90 to-[#2a5298]/90 backdrop-blur-md border-b border-white/20 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="p-2 landing-primary rounded-lg shadow-lg">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <span className="text-3xl font-extrabold landing-text">Arogyamitra</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button className="btn-landing">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-4xl mx-auto"
            >
              <h1 className="text-5xl md:text-6xl font-bold landing-text mb-6">
                Secure Medical Records for
                <span className="landing-primary bg-clip-text text-transparent block">Migrant Workers</span>
              </h1>
              <p className="text-xl landing-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
                A comprehensive platform that ensures migrant workers' medical records are 
                secure, accessible, and properly managed across healthcare providers and government agencies.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/signup">
                  <Button size="lg" className="btn-landing text-lg px-8 py-4">
                    Start Free Trial
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="bg-transparent text-lg px-8 py-4 border-white/30 text-white hover:bg-white/10">
                    Sign In
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Hero Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-16 relative"
            >
              <div className="relative max-w-4xl mx-auto">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 shadow-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="card-elevated bg-white/90">
                      <CardContent className="p-6 text-center">
                        <div className="w-16 h-16 landing-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <Users className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2">Migrant Workers</h3>
                        <p className="text-sm text-gray-600">Upload and manage medical documents securely</p>
                      </CardContent>
                    </Card>
                    <Card className="card-elevated bg-white/90">
                      <CardContent className="p-6 text-center">
                        <div className="w-16 h-16 landing-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <Stethoscope className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2">Healthcare Providers</h3>
                        <p className="text-sm text-gray-600">Access patient records and update health status</p>
                      </CardContent>
                    </Card>
                    <Card className="card-elevated bg-white/90">
                      <CardContent className="p-6 text-center">
                        <div className="w-16 h-16 landing-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <Search className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2">Government Officials</h3>
                        <p className="text-sm text-gray-600">Monitor health patterns and ensure compliance</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>


      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold landing-text mb-4">
                Why Choose <span className="landing-primary bg-clip-text text-transparent">Arogyamitra</span>?
              </h2>
              <p className="text-xl landing-text-secondary max-w-3xl mx-auto">
                Built with security, privacy, and ease of use in mind to serve the unique needs 
                of migrant worker healthcare management.
              </p>
            </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                >
                  <Card className="card-elevated card-hover h-full bg-white/90 backdrop-blur-sm border-white/20">
                    <CardContent className="p-8 text-center">
                      <div className="w-16 h-16 landing-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                      <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl font-bold landing-text mb-6">
              Ready to Transform Healthcare Management?
            </h2>
            <p className="text-xl landing-text-secondary mb-8">
              Join thousands of healthcare professionals and migrant workers who trust Arogyamitra 
              for secure, efficient medical record management.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="btn-landing text-lg px-8 py-4">
                  Get Started Today
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="text-lg px-8 py-4 border-white/30 text-white hover:bg-white/10">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-[#1e3c72] to-[#2a5298] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-2 landing-primary rounded-lg shadow-lg">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <span className="text-3xl font-extrabold">Arogyamitra</span>
              </div>
              <p className="text-gray-400 mb-6 max-w-md">
                Secure, encrypted medical record management for migrant workers, 
                healthcare providers, and government agencies.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                  <Globe className="h-5 w-5" />
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                  <Heart className="h-5 w-5" />
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                  <Zap className="h-5 w-5" />
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Product</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 Arogyamitra. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
