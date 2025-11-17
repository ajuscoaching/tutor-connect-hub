import { Link } from "react-router-dom";
import { GraduationCap, Mail, Phone } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">TutorConnect</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Connecting students with qualified tutors for online learning.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/tutors" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Find Tutors
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          {/* For Students */}
          <div>
            <h3 className="font-semibold mb-4">For Students</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/post-requirement" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Post Requirement
                </Link>
              </li>
              <li>
                <Link to="/faq#student" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Student FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* For Tutors */}
          <div>
            <h3 className="font-semibold mb-4">For Tutors</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/auth/tutor" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Tutor Login
                </Link>
              </li>
              <li>
                <Link to="/faq#tutor" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Tutor FAQ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} TutorConnect. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
