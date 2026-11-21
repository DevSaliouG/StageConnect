import React from 'react';
import { Briefcase } from 'lucide-react';

const Footer: React.FC = () => (
  <footer className="bg-white border-t border-gray-200 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary-600" />
          <span className="text-sm font-semibold text-gray-900">Stage<span className="text-primary-600">Connect</span></span>
        </div>
        <p className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} StageConnect. Projet académique — Laboratoire OWASP.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
