import React from 'react';
import { X, ExternalLink, Github } from 'lucide-react';

interface PortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  polygonId: number;
  polygonType?: 'pentagon' | 'hexagon';
}

// Sample portfolio projects data
const portfolioProjects = [
  {
    id: 0,
    title: "AI-Powered Analytics Dashboard",
    description: "A comprehensive dashboard featuring machine learning insights, real-time data visualization, and predictive analytics for business intelligence.",
    technologies: ["React", "TypeScript", "Python", "TensorFlow", "D3.js"],
    liveUrl: "https://example.com/project1",
    githubUrl: "https://github.com/username/project1",
    image: "https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 1,
    title: "E-Commerce Platform",
    description: "Full-stack e-commerce solution with payment integration, inventory management, and admin dashboard. Supports multiple vendors and real-time notifications.",
    technologies: ["Next.js", "Node.js", "PostgreSQL", "Stripe", "Redis"],
    liveUrl: "https://example.com/project2",
    githubUrl: "https://github.com/username/project2",
    image: "https://images.pexels.com/photos/230544/pexels-photo-230544.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 2,
    title: "Mobile Health Tracking App",
    description: "Cross-platform mobile application for health monitoring with wearable device integration, health metrics tracking, and personalized recommendations.",
    technologies: ["React Native", "Firebase", "HealthKit", "Node.js", "MongoDB"],
    liveUrl: "https://example.com/project3",
    githubUrl: "https://github.com/username/project3",
    image: "https://images.pexels.com/photos/4386431/pexels-photo-4386431.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 3,
    title: "Real-Time Chat Application",
    description: "Scalable chat application with real-time messaging, file sharing, and video calling capabilities. Built with modern web technologies.",
    technologies: ["Socket.io", "React", "Express", "WebRTC", "MongoDB"],
    liveUrl: "https://example.com/project4",
    githubUrl: "https://github.com/username/project4",
    image: "https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 4,
    title: "Blockchain Voting System",
    description: "Secure and transparent voting system built on blockchain technology with smart contracts and decentralized architecture.",
    technologies: ["Solidity", "Web3.js", "React", "Ethereum", "IPFS"],
    liveUrl: "https://example.com/project5",
    githubUrl: "https://github.com/username/project5",
    image: "https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 5,
    title: "IoT Smart Home Dashboard",
    description: "Comprehensive IoT dashboard for smart home automation with device control, energy monitoring, and predictive maintenance.",
    technologies: ["Arduino", "Raspberry Pi", "MQTT", "React", "InfluxDB"],
    liveUrl: "https://example.com/project6",
    githubUrl: "https://github.com/username/project6",
    image: "https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 6,
    title: "Machine Learning Image Classifier",
    description: "Advanced image classification system using deep learning with real-time processing and high accuracy recognition capabilities.",
    technologies: ["TensorFlow", "Python", "OpenCV", "Flask", "Docker"],
    liveUrl: "https://example.com/project7",
    githubUrl: "https://github.com/username/project7",
    image: "https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg?auto=compress&cs=tinysrgb&w=600"
  },
  {
    id: 7,
    title: "Cloud Infrastructure Manager",
    description: "Multi-cloud infrastructure management platform with automated deployment, monitoring, and cost optimization features.",
    technologies: ["AWS", "Terraform", "Kubernetes", "Go", "Prometheus"],
    liveUrl: "https://example.com/project8",
    githubUrl: "https://github.com/username/project8",
    image: "https://images.pexels.com/photos/1181298/pexels-photo-1181298.jpeg?auto=compress&cs=tinysrgb&w=600"
  }
];

const PortfolioModal: React.FC<PortfolioModalProps> = ({ isOpen, onClose, polygonId, polygonType = 'hexagon' }) => {
  if (!isOpen) return null;

  const project = portfolioProjects[polygonId] || {
    id: polygonId,
    title: `Portfolio Project ${polygonId + 1}`,
    description: "This is a placeholder for your portfolio project. Replace with your actual project details, technologies used, and links.",
    technologies: ["Technology 1", "Technology 2", "Technology 3"],
    liveUrl: "#",
    githubUrl: "#",
    image: "https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?auto=compress&cs=tinysrgb&w=600"
  };

  return (
    <div className="fixed inset-0 bg-neutral-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-neutral-50 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative shadow-2xl border border-neutral-200">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-neutral-200 rounded-full transition-colors z-10"
        >
          <X className="w-6 h-6 text-neutral-600" />
        </button>

        {/* Project image */}
        <div className="relative h-64 bg-gradient-to-r from-primary-600 to-accent-600 rounded-t-2xl overflow-hidden">
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-neutral-900/10" />
          <div className="absolute bottom-4 left-6 text-white">
            <span className="bg-neutral-900/60 backdrop-blur-sm px-3 py-2 rounded-full text-sm font-medium">
              {polygonType === 'pentagon' ? 'Pentagon' : 'Hexagon'} {polygonId + 1}
            </span>
          </div>
        </div>

        {/* Project content */}
        <div className="p-6">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-4 tracking-tight">{project.title}</h2>
          
          <p className="text-neutral-600 mb-6 leading-relaxed">
            {project.description}
          </p>

          {/* Technologies */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">Technologies Used</h3>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech, index) => (
                <span
                  key={index}
                  className="bg-neutral-200 text-neutral-700 px-3 py-1 rounded-full text-sm font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-4">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              <ExternalLink className="w-4 h-4" />
              View Live
            </a>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-neutral-800 text-white px-6 py-3 rounded-lg hover:bg-neutral-900 transition-colors font-medium"
            >
              <Github className="w-4 h-4" />
              View Code
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioModal;