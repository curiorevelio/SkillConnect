
import { db, pool } from "./db";
import { users, expertProfiles, services } from "@shared/schema";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

const dummyExperts = [
  {
    user: {
      email: "sarah.johnson@email.com",
      password: "password123",
      firstName: "Sarah",
      lastName: "Johnson",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Senior Software Engineer & Tech Lead",
      bio: "Experienced full-stack developer with 8+ years in React, Node.js, and cloud architecture. Passionate about mentoring junior developers and building scalable applications.",
      hourlyRate: "85.00",
      skills: ["React", "Node.js", "TypeScript", "AWS", "Docker", "GraphQL"],
      experience: "Led development teams at Google and Spotify. Built systems serving millions of users.",
      yearsOfExperience: 8,
      isActive: true
    },
    services: [
      { name: "Code Review Session", description: "Comprehensive code review and feedback", duration: 60, price: "85.00" },
      { name: "System Design Consultation", description: "Architecture planning and scalability advice", duration: 90, price: "120.00" }
    ]
  },
  {
    user: {
      email: "michael.chen@email.com",
      password: "password123",
      firstName: "Michael",
      lastName: "Chen",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Data Science & ML Expert",
      bio: "PhD in Machine Learning with expertise in Python, TensorFlow, and statistical analysis. Helped 100+ students transition into data science careers.",
      hourlyRate: "95.00",
      skills: ["Python", "TensorFlow", "PyTorch", "SQL", "Statistics", "Deep Learning"],
      experience: "Former ML researcher at Stanford. Published 15+ papers in top-tier conferences.",
      yearsOfExperience: 12,
      isActive: true
    },
    services: [
      { name: "ML Model Review", description: "Analysis and optimization of machine learning models", duration: 75, price: "95.00" },
      { name: "Data Science Career Guidance", description: "Career transition and skill development advice", duration: 45, price: "65.00" }
    ]
  },
  {
    user: {
      email: "emily.rodriguez@email.com",
      password: "password123",
      firstName: "Emily",
      lastName: "Rodriguez",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "UX/UI Design Specialist",
      bio: "Award-winning designer with 6 years experience at Apple and Airbnb. Specialized in mobile-first design and user research methodologies.",
      hourlyRate: "75.00",
      skills: ["Figma", "Sketch", "Prototyping", "User Research", "Design Systems", "Accessibility"],
      experience: "Led design for iOS apps with 10M+ downloads. Expert in accessibility and inclusive design.",
      yearsOfExperience: 6,
      isActive: true
    },
    services: [
      { name: "Design Portfolio Review", description: "Detailed feedback on design portfolio and case studies", duration: 60, price: "75.00" },
      { name: "UX Research Consultation", description: "User research methodology and analysis", duration: 90, price: "110.00" }
    ]
  },
  {
    user: {
      email: "david.kim@email.com",
      password: "password123",
      firstName: "David",
      lastName: "Kim",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "DevOps & Cloud Architecture Expert",
      bio: "Kubernetes and cloud infrastructure specialist. Helped companies save millions through optimized deployments and automation.",
      hourlyRate: "110.00",
      skills: ["Kubernetes", "AWS", "Terraform", "CI/CD", "Monitoring", "Security"],
      experience: "Principal DevOps Engineer at Netflix. Managed infrastructure for global streaming platform.",
      yearsOfExperience: 15,
      isActive: true
    },
    services: [
      { name: "Infrastructure Review", description: "Cloud architecture assessment and optimization", duration: 120, price: "150.00" },
      { name: "DevOps Mentoring", description: "One-on-one DevOps skills development", duration: 60, price: "110.00" }
    ]
  },
  {
    user: {
      email: "jessica.wilson@email.com",
      password: "password123",
      firstName: "Jessica",
      lastName: "Wilson",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Product Management & Strategy",
      bio: "Former Head of Product at Uber. Expert in product strategy, roadmapping, and cross-functional team leadership.",
      hourlyRate: "125.00",
      skills: ["Product Strategy", "Roadmapping", "Analytics", "A/B Testing", "Stakeholder Management", "OKRs"],
      experience: "Launched 5+ major product initiatives. Led teams of 50+ engineers and designers.",
      yearsOfExperience: 11,
      isActive: true
    },
    services: [
      { name: "Product Strategy Session", description: "Product roadmap and strategy development", duration: 90, price: "125.00" },
      { name: "PM Interview Prep", description: "Product management interview preparation", duration: 60, price: "95.00" }
    ]
  },
  {
    user: {
      email: "alex.thompson@email.com",
      password: "password123",
      firstName: "Alex",
      lastName: "Thompson",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Cybersecurity & Penetration Testing",
      bio: "Certified ethical hacker with CISSP and CEH certifications. Secured Fortune 500 companies against cyber threats.",
      hourlyRate: "140.00",
      skills: ["Penetration Testing", "Network Security", "Incident Response", "Risk Assessment", "Compliance", "Forensics"],
      experience: "10+ years in cybersecurity. Led security audits for major financial institutions.",
      yearsOfExperience: 13,
      isActive: true
    },
    services: [
      { name: "Security Assessment", description: "Comprehensive security review and recommendations", duration: 150, price: "200.00" },
      { name: "Cybersecurity Career Guidance", description: "Career development in cybersecurity field", duration: 45, price: "85.00" }
    ]
  },
  {
    user: {
      email: "maria.garcia@email.com",
      password: "password123",
      firstName: "Maria",
      lastName: "Garcia",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Mobile App Development (iOS/Android)",
      bio: "Native and cross-platform mobile developer. Built apps with 50M+ combined downloads across iOS and Android.",
      hourlyRate: "90.00",
      skills: ["Swift", "Kotlin", "React Native", "Flutter", "App Store Optimization", "Mobile UX"],
      experience: "Senior iOS developer at Instagram. Expert in performance optimization and App Store success.",
      yearsOfExperience: 9,
      isActive: true
    },
    services: [
      { name: "App Code Review", description: "Mobile app architecture and code review", duration: 75, price: "90.00" },
      { name: "App Store Launch Strategy", description: "App marketing and launch optimization", duration: 60, price: "75.00" }
    ]
  },
  {
    user: {
      email: "robert.anderson@email.com",
      password: "password123",
      firstName: "Robert",
      lastName: "Anderson",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1556157382-0a7c4a20e1b5?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Blockchain & Web3 Developer",
      bio: "Smart contract developer and DeFi protocol architect. Deep expertise in Solidity, Ethereum, and Layer 2 solutions.",
      hourlyRate: "150.00",
      skills: ["Solidity", "Ethereum", "Web3.js", "DeFi", "Smart Contracts", "Layer 2"],
      experience: "Built DeFi protocols managing $100M+ TVL. Core contributor to major Web3 projects.",
      yearsOfExperience: 7,
      isActive: true
    },
    services: [
      { name: "Smart Contract Audit", description: "Security review of smart contracts", duration: 180, price: "250.00" },
      { name: "Web3 Development Mentoring", description: "Blockchain development guidance", duration: 60, price: "150.00" }
    ]
  },
  {
    user: {
      email: "lisa.brown@email.com",
      password: "password123",
      firstName: "Lisa",
      lastName: "Brown",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Digital Marketing & Growth Hacking",
      bio: "Growth marketing expert who scaled startups from 0 to millions of users. Specialized in SEO, paid ads, and conversion optimization.",
      hourlyRate: "80.00",
      skills: ["SEO", "Google Ads", "Facebook Ads", "Analytics", "Conversion Optimization", "Email Marketing"],
      experience: "Grew 3 startups to $10M+ ARR. Former Growth Lead at Dropbox.",
      yearsOfExperience: 14,
      isActive: true
    },
    services: [
      { name: "Marketing Strategy Review", description: "Comprehensive marketing strategy assessment", duration: 90, price: "100.00" },
      { name: "Growth Hacking Workshop", description: "Hands-on growth tactics and implementation", duration: 120, price: "140.00" }
    ]
  },
  {
    user: {
      email: "james.taylor@email.com",
      password: "password123",
      firstName: "James",
      lastName: "Taylor",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Database Design & Performance Optimization",
      bio: "Database architect with expertise in PostgreSQL, MongoDB, and distributed systems. Optimized queries serving billions of requests.",
      hourlyRate: "100.00",
      skills: ["PostgreSQL", "MongoDB", "Redis", "Query Optimization", "Database Design", "Sharding"],
      experience: "Database architect at Uber. Designed systems handling 100M+ rides per day.",
      yearsOfExperience: 16,
      isActive: true
    },
    services: [
      { name: "Database Performance Audit", description: "Query optimization and performance tuning", duration: 120, price: "150.00" },
      { name: "Database Design Consultation", description: "Schema design and architecture planning", duration: 90, price: "120.00" }
    ]
  },
  {
    user: {
      email: "amanda.white@email.com",
      password: "password123",
      firstName: "Amanda",
      lastName: "White",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Technical Writing & Documentation",
      bio: "Technical communication specialist with 7+ years creating developer documentation for major tech companies.",
      hourlyRate: "65.00",
      skills: ["Technical Writing", "API Documentation", "Developer Relations", "Content Strategy", "Information Architecture"],
      experience: "Documentation lead at Stripe. Created award-winning developer resources.",
      yearsOfExperience: 7,
      isActive: true
    },
    services: [
      { name: "Documentation Review", description: "Technical documentation audit and improvement", duration: 75, price: "65.00" },
      { name: "Writing Skills Coaching", description: "Technical writing skills development", duration: 60, price: "60.00" }
    ]
  },
  {
    user: {
      email: "kevin.lee@email.com",
      password: "password123",
      firstName: "Kevin",
      lastName: "Lee",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Game Development & Unity Expert",
      bio: "Indie game developer and Unity specialist. Shipped 5+ games on Steam and mobile platforms with 2M+ downloads.",
      hourlyRate: "70.00",
      skills: ["Unity", "C#", "Game Design", "3D Modeling", "Animation", "Mobile Gaming"],
      experience: "Senior developer at EA Games. Expert in multiplayer systems and mobile optimization.",
      yearsOfExperience: 10,
      isActive: true
    },
    services: [
      { name: "Game Code Review", description: "Unity project review and optimization", duration: 90, price: "85.00" },
      { name: "Game Design Consultation", description: "Gameplay mechanics and monetization strategy", duration: 60, price: "70.00" }
    ]
  },
  {
    user: {
      email: "stephanie.davis@email.com",
      password: "password123",
      firstName: "Stephanie",
      lastName: "Davis",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "E-commerce & Shopify Development",
      bio: "E-commerce specialist with expertise in Shopify, WooCommerce, and conversion optimization. Helped stores achieve 8-figure revenues.",
      hourlyRate: "75.00",
      skills: ["Shopify", "WooCommerce", "Liquid", "E-commerce Analytics", "Conversion Optimization", "Payment Systems"],
      experience: "Built custom e-commerce solutions for Fortune 500 brands. Expert in store optimization.",
      yearsOfExperience: 5,
      isActive: true
    },
    services: [
      { name: "Store Performance Audit", description: "E-commerce optimization and conversion analysis", duration: 120, price: "120.00" },
      { name: "Shopify Development", description: "Custom Shopify theme and app development", duration: 90, price: "90.00" }
    ]
  },
  {
    user: {
      email: "daniel.martin@email.com",
      password: "password123",
      firstName: "Daniel",
      lastName: "Martin",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Quality Assurance & Test Automation",
      bio: "QA architect with expertise in test automation frameworks. Reduced testing cycles by 80% through intelligent automation strategies.",
      hourlyRate: "85.00",
      skills: ["Selenium", "Cypress", "Jest", "Test Strategy", "CI/CD Testing", "Performance Testing"],
      experience: "QA Lead at Microsoft. Designed testing frameworks used by thousands of developers.",
      yearsOfExperience: 12,
      isActive: true
    },
    services: [
      { name: "Test Strategy Review", description: "QA process optimization and automation planning", duration: 90, price: "100.00" },
      { name: "Test Automation Setup", description: "Implementation of automated testing frameworks", duration: 120, price: "140.00" }
    ]
  },
  {
    user: {
      email: "nicole.clark@email.com",
      password: "password123",
      firstName: "Nicole",
      lastName: "Clark",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "AI/ML Research & Implementation",
      bio: "AI researcher with PhD from MIT. Specialized in computer vision and natural language processing applications.",
      hourlyRate: "160.00",
      skills: ["Computer Vision", "NLP", "TensorFlow", "PyTorch", "Research", "Model Deployment"],
      experience: "Principal AI Scientist at OpenAI. Published research in top AI conferences.",
      yearsOfExperience: 18,
      isActive: true
    },
    services: [
      { name: "AI Project Consultation", description: "AI/ML project feasibility and strategy", duration: 90, price: "160.00" },
      { name: "Research Paper Review", description: "Academic research guidance and feedback", duration: 75, price: "140.00" }
    ]
  },
  {
    user: {
      email: "brian.wilson@email.com",
      password: "password123",
      firstName: "Brian",
      lastName: "Wilson",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Startup Founder & Business Strategy",
      bio: "Serial entrepreneur with 3 successful exits. Expert in startup strategy, fundraising, and scaling operations.",
      hourlyRate: "200.00",
      skills: ["Business Strategy", "Fundraising", "Operations", "Team Building", "Market Analysis", "Pitch Decks"],
      experience: "Founded and sold 3 startups. Raised $50M+ in venture funding.",
      yearsOfExperience: 22,
      isActive: true
    },
    services: [
      { name: "Startup Strategy Session", description: "Business model and growth strategy development", duration: 120, price: "240.00" },
      { name: "Pitch Deck Review", description: "Investor presentation optimization", duration: 90, price: "180.00" }
    ]
  },
  {
    user: {
      email: "rachel.moore@email.com",
      password: "password123",
      firstName: "Rachel",
      lastName: "Moore",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Content Creation & Social Media Strategy",
      bio: "Digital content strategist who built personal brands with millions of followers. Expert in viral content and audience growth.",
      hourlyRate: "60.00",
      skills: ["Content Strategy", "Social Media", "Video Production", "Influencer Marketing", "Brand Building", "Analytics"],
      experience: "Grew social media accounts to 5M+ followers. Content strategy consultant for major brands.",
      yearsOfExperience: 4,
      isActive: true
    },
    services: [
      { name: "Content Strategy Audit", description: "Social media and content optimization", duration: 75, price: "70.00" },
      { name: "Personal Brand Building", description: "Individual brand development and strategy", duration: 90, price: "85.00" }
    ]
  },
  {
    user: {
      email: "thomas.anderson@email.com",
      password: "password123",
      firstName: "Thomas",
      lastName: "Anderson",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "System Architecture & Microservices",
      bio: "Principal architect specializing in microservices and distributed systems. Designed systems for companies processing billions of transactions.",
      hourlyRate: "130.00",
      skills: ["Microservices", "System Design", "Event-Driven Architecture", "API Design", "Scalability", "Performance"],
      experience: "Principal Engineer at Amazon. Architected systems handling Black Friday traffic.",
      yearsOfExperience: 19,
      isActive: true
    },
    services: [
      { name: "Architecture Review", description: "System architecture assessment and recommendations", duration: 150, price: "195.00" },
      { name: "Microservices Design", description: "Microservices architecture planning and design", duration: 120, price: "156.00" }
    ]
  },
  {
    user: {
      email: "jennifer.taylor@email.com",
      password: "password123",
      firstName: "Jennifer",
      lastName: "Taylor",
      userType: "expert" as const,
      profileImageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face&auto=format"
    },
    profile: {
      title: "Leadership & Engineering Management",
      bio: "VP of Engineering with experience managing teams of 200+ engineers. Expert in scaling engineering organizations and technical leadership.",
      hourlyRate: "180.00",
      skills: ["Engineering Management", "Team Leadership", "Technical Strategy", "Hiring", "Performance Management", "Culture"],
      experience: "VP Engineering at Slack. Scaled engineering from 20 to 200+ people.",
      yearsOfExperience: 25,
      isActive: true
    },
    services: [
      { name: "Leadership Coaching", description: "Engineering leadership and management guidance", duration: 90, price: "180.00" },
      { name: "Team Building Strategy", description: "Engineering team scaling and organization", duration: 75, price: "150.00" }
    ]
  },
  {
    user: {
      email: "inactive.expert@email.com",
      password: "password123",
      firstName: "Inactive",
      lastName: "Expert",
      userType: "expert" as const,
      profileImageUrl: null
    },
    profile: {
      title: "Inactive Expert Profile",
      bio: "This expert is currently inactive for testing purposes.",
      hourlyRate: "50.00",
      skills: ["Testing"],
      experience: "Used for testing inactive profiles.",
      yearsOfExperience: 2,
      isActive: false
    },
    services: []
  }
];

async function seedDatabase() {
  console.log("Starting database seeding...");
  
  try {
    // Clear existing data to avoid conflicts
    console.log("Clearing existing data...");
    await db.delete(services);
    await db.delete(expertProfiles);
    await db.delete(users);
    console.log("Existing data cleared.");
    
    for (const expertData of dummyExperts) {
      // Hash password
      const hashedPassword = await bcrypt.hash(expertData.user.password, 10);
      
      // Create user
      const [user] = await db
        .insert(users)
        .values({
          ...expertData.user,
          password: hashedPassword,
        })
        .returning();
      
      console.log(`Created user: ${user.firstName} ${user.lastName}`);
      
      // Create expert profile
      const [profile] = await db
        .insert(expertProfiles)
        .values({
          ...expertData.profile,
          userId: user.id,
        })
        .returning();
      
      console.log(`Created expert profile: ${profile.title}`);
      
      // Create services
      if (expertData.services.length > 0) {
        for (const serviceData of expertData.services) {
          await db
            .insert(services)
            .values({
              ...serviceData,
              expertId: profile.id,
            });
        }
        console.log(`Created ${expertData.services.length} services for ${user.firstName}`);
      }
    }
    
    console.log("Database seeding completed successfully!");
    console.log(`Created ${dummyExperts.length} experts with their profiles and services`);
    
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run the seed function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().catch(console.error);
}

export { seedDatabase };
