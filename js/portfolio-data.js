/**
 * Portfolio Single Source of Truth
 * ---------------------------------------------------------------------------
 * All verified content for Frodolfre Rodrigo Lazo V.
 * Powers the UI components, Project Showcase, Interactive Resume,
 * Local AI Portfolio Assistant, and Developer Terminal.
 *
 * Integration Hooks (leave empty until ready — UI handles empty states honestly):
 *  - contactEndpoint : POST endpoint (e.g. Formspree, Web3Forms, or custom PHP)
 *  - githubUsername  : Public GitHub handle to fetch live repository activity
 *  - resumeUrl       : Optional static PDF path (e.g. "assets/Frodolfre-Lazo-Resume.pdf")
 */
window.PORTFOLIO_DATA = {
  integrations: {
    // Direct PHP SMTP backend (OTP-style server-to-Gmail delivery strictly to frodolfrerodrigolazo06@gmail.com)
    // Configure your 16-char Google App Password once inside config/mail-config.php
    contactEndpoint: "contact.php",
    // Optional static-host fallback (only used if contactEndpoint is emptied): https://web3forms.com/
    web3formsKey: "",
    // Example: "your-github-username" (leave empty to keep GitHub card hidden)
    githubUsername: "",
    // Optional static PDF file path. When empty, the Interactive Resume print/PDF & HTML export is used.
    resumeUrl: ""
  },

  person: {
    brand: "Lazo",
    fullName: "Frodolfre Rodrigo Lazo V",
    shortName: "Frodolfre Lazo",
    primaryTitle: "Web Developer",
    typingRoles: [
      "Web Developer",
      "BSIT Student at STI Fairview",
      "Aspiring Full Stack Developer",
      "PHP & Java Application Builder"
    ],
    availability: {
      status: "Open to Internships & Web Projects",
      detail: "Available for collaborations, academic showcases, and entry-level IT opportunities",
      responseTime: "Typically replies within 24 hours"
    },
    location: {
      city: "Quezon City, Philippines",
      timezone: "Asia/Manila",
      tzShort: "PHT",
      mapsUrl: "https://maps.google.com/?q=Quezon+City,+Philippines"
    },
    contact: {
      email: "frodolfrerodrigolazo06@gmail.com",
      phone: "+63 910 608 0463",
      phoneHref: "tel:+639106080463"
    },
    socials: [
      {
        id: "instagram",
        name: "Instagram",
        handle: "@the_pip5",
        url: "https://www.instagram.com/the_pip5/"
      },
      {
        id: "facebook",
        name: "Facebook",
        handle: "paul.lazo.37",
        url: "https://www.facebook.com/paul.lazo.37"
      },
      {
        id: "discord",
        name: "Discord",
        handle: "lazo_47040",
        url: "https://discord.com/users/lazo_47040"
      }
    ],
    portraits: {
      dark: {
        default: "profile.png",
        hover: "profile_hover.png",
        label: "Night Vision"
      },
      light: {
        default: "dark-profile.png",
        hover: "dark-profile_hover.png",
        label: "Shades On"
      }
    },
    intro:
      "Information Technology student at STI Fairview building real-time ordering, inventory, and e-commerce applications with HTML, CSS, JavaScript, PHP, and Java — steadily working toward Full Stack Development.",
    bio:
      "I am an Information Technology (IT) student with a passion for technology and learning new skills. I enjoy programming, problem-solving, and exploring different areas of IT. I am committed to improving my knowledge and gaining experience to build a successful career in the technology industry."
  },

  stats: [
    {
      value: "4",
      label: "Built Projects",
      detail: "Web & Java systems"
    },
    {
      value: "9",
      label: "Technical Skills",
      detail: "Web, OOP, Design & Security"
    },
    {
      value: "2",
      label: "Core Stacks",
      detail: "PHP Web & Java Apps"
    },
    {
      value: "< 24h",
      label: "Response Time",
      detail: "Quezon City (UTC+8)"
    }
  ],

  aboutCards: [
    {
      id: "education",
      title: "Education",
      eyebrow: "STI Fairview · BSIT",
      summary:
        "Currently studying Bachelor of Science in Information Technology at STI Fairview. Where I am developing knowledge and skills in programming, database management, networking, web development, and information systems. My studies have strengthened my analytical thinking, problem-solving abilities, and understanding of modern technologies, preparing me for a professional career in the IT industry."
    },
    {
      id: "experience",
      title: "Hands-On Experience",
      eyebrow: "Academic & Team Builds",
      summary:
        "As an Information Technology student, I have gained experience through academic projects and hands-on activities involving software development, database design, web development, and system analysis. I have worked both independently and in team environments, applying technical knowledge to solve problems, develop functional systems, and improve my understanding of real-world IT practices. These experiences have strengthened my technical, communication, and teamwork skills."
    },
    {
      id: "goal",
      title: "Career Goal",
      eyebrow: "Path to Full Stack",
      summary:
        "My goal is to become a Full Stack Developer capable of designing, developing, and maintaining complete web and software applications. I aim to strengthen my skills in both front-end and back-end development, including technologies such as HTML, CSS, JavaScript, React, PHP, Node.js, databases, and cloud services. Through continuous learning and practical experience, I aspire to create efficient, user-friendly, and innovative solutions that address real-world challenges while building a successful career in the technology industry."
    },
    {
      id: "interests",
      title: "Interests",
      eyebrow: "Continuous Curiosity",
      summary:
        "I am passionate about technology, software development, and learning new programming languages and frameworks. My interests include full-stack web development, database management, cybersecurity, and emerging technologies. I also enjoy working on personal projects, exploring innovative digital solutions, and continuously improving my technical skills to stay updated with industry trends."
    }
  ],

  skills: [
    {
      id: "html",
      name: "HTML",
      category: "frontend",
      categoryLabel: "Frontend Development",
      color: "#e44d26",
      usage: "Semantic page architecture, accessible forms, and structured markup across web builds."
    },
    {
      id: "css",
      name: "CSS",
      category: "frontend",
      categoryLabel: "Frontend Development",
      color: "#2965f1",
      usage: "Responsive layouts, dark/light theming, smooth transitions, and clean interface styling."
    },
    {
      id: "javascript",
      name: "JavaScript",
      category: "frontend",
      categoryLabel: "Frontend Development",
      color: "#f7df1e",
      usage: "Interactive client-side logic, form validation, dynamic UI state, and ordering workflows."
    },
    {
      id: "php",
      name: "PHP",
      category: "backend",
      categoryLabel: "Backend Development",
      color: "#777bb3",
      usage: "Server-side order processing and automated real-time inventory synchronization."
    },
    {
      id: "java",
      name: "Java",
      category: "languages",
      categoryLabel: "Programming Languages",
      color: "#e76f00",
      usage: "Object-oriented application logic, shopping cart checkout, and order history data flow."
    },
    {
      id: "csharp",
      name: "C#",
      category: "languages",
      categoryLabel: "Programming Languages",
      color: "#9b4f96",
      usage: "Object-oriented programming fundamentals and structured software development coursework."
    },
    {
      id: "ui-design",
      name: "UI Design",
      category: "other",
      categoryLabel: "Design & Creative",
      color: "#06b6d4",
      usage: "Designing intuitive layouts, clear visual hierarchy, and approachable user interfaces."
    },
    {
      id: "editing",
      name: "Editing",
      category: "other",
      categoryLabel: "Design & Creative",
      color: "#ec4899",
      usage: "Polishing visual assets, digital presentations, and creative media for projects."
    },
    {
      id: "cyber-security",
      name: "Cyber Security",
      category: "security",
      categoryLabel: "Security & IT",
      color: "#10b981",
      usage: "Foundational security awareness, safe coding practices, and ongoing IT exploration."
    }
  ],

  academicFoundations: [
    "Database Management & Design",
    "System Analysis",
    "Networking Fundamentals",
    "Information Systems",
    "Team & Independent Delivery"
  ],

  learningRoadmap: [
    { name: "React", area: "Frontend Framework" },
    { name: "Node.js", area: "JavaScript Runtime" },
    { name: "Databases", area: "Advanced Data Modeling" },
    { name: "Cloud Services", area: "Modern Deployment" }
  ],

  projects: [
    {
      id: "masters-satti",
      number: "01",
      featured: true,
      title: "Ordering & Inventory for Master's Satti",
      shortTitle: "Master's Satti System",
      category: "web",
      categoryLabel: "Web & PHP",
      stack: ["HTML", "CSS", "JavaScript", "PHP"],
      summary:
        "Customers place orders online while inventory updates in real time. Stock levels are monitored automatically for accurate, organized operations.",
      details:
        "A dedicated online ordering and inventory management web application built for Master's Satti. Designed to connect customer-facing ordering directly with backend stock tracking so every completed order updates inventory levels automatically, reducing manual errors and keeping daily operations organized.",
      highlights: [
        "Customer-facing online ordering flow built with semantic HTML, CSS, and JavaScript",
        "Real-time inventory deduction powered by PHP server-side logic",
        "Automated stock level monitoring for organized day-to-day operations",
        "Clear separation between storefront ordering and stock management workflows"
      ],
      role: "Web Application Developer (Academic / Applied Project)",
      themeAccent: "#f59e0b",
      previewType: "satti",
      // Populate with real URLs when hosted publicly
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "sarjen",
      number: "02",
      featured: false,
      title: "Ordering & Inventory for Sarjen",
      shortTitle: "Sarjen Inventory Web App",
      category: "web",
      categoryLabel: "Web & PHP",
      stack: ["HTML", "CSS", "JavaScript", "PHP"],
      summary:
        "Streamlines ordering and inventory tracking — users place orders online while the business monitors stock levels in real time.",
      details:
        "A streamlined web-based ordering and inventory tracking system developed for Sarjen. Built to simplify how customers submit orders online while giving the business immediate visibility into current stock counts and order activity.",
      highlights: [
        "Streamlined online order placement designed for fast customer use",
        "Live inventory tracking to help prevent stockouts and over-ordering",
        "PHP-driven backend processing paired with responsive web UI",
        "Structured data flow supporting reliable order and stock visibility"
      ],
      role: "Web Application Developer (Academic / Applied Project)",
      themeAccent: "#10b981",
      previewType: "sarjen",
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "martease",
      number: "03",
      featured: false,
      title: "MartEase",
      shortTitle: "MartEase E-Commerce",
      category: "java",
      categoryLabel: "Java Application",
      stack: ["Java"],
      summary:
        "A simple e-commerce web application for a fictional store — product listings, shopping cart, and a full checkout process built in Java.",
      details:
        "MartEase is an end-to-end e-commerce application built in Java for a fictional retail store. It implements the core commerce lifecycle — browsing product listings, managing items in a shopping cart, calculating totals, and completing a structured checkout process.",
      highlights: [
        "Structured product catalog and item listing views",
        "Interactive shopping cart state management (add, update, remove items)",
        "Complete end-to-end checkout flow with order summary calculation",
        "Clean object-oriented Java architecture separating models and flow logic"
      ],
      role: "Java Developer (Academic Project)",
      themeAccent: "#3b82f6",
      previewType: "martease",
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "restaurant-ordering",
      number: "04",
      featured: false,
      title: "Restaurant Ordering System",
      shortTitle: "Restaurant Ordering UI",
      category: "java",
      categoryLabel: "Java Application",
      stack: ["Java"],
      summary:
        "A restaurant ordering system allowing customers to place orders and view their history — built to practice Java UI logic and data flow.",
      details:
        "A Java-based restaurant ordering system focused on intuitive order entry and clean data management. Customers can browse menu selections, place orders, and review their past order history — built specifically to strengthen Java UI logic and application data flow.",
      highlights: [
        "Customer menu ordering workflow with clear interactive controls",
        "Built-in order history view to inspect previous customer orders",
        "Structured Java UI event handling and predictable state/data flow",
        "Built to practice practical software design and user-centered interaction"
      ],
      role: "Java Developer (Academic Project)",
      themeAccent: "#8b5cf6",
      previewType: "restaurant",
      liveUrl: "",
      repoUrl: ""
    }
  ],

  timeline: [
    {
      type: "Education",
      status: "Current",
      title: "Bachelor of Science in Information Technology (BSIT)",
      organization: "STI Fairview · Quezon City, Philippines",
      description:
        "Building strong foundations in programming, database management, networking, web development, and information systems while sharpening analytical thinking and problem-solving skills.",
      tags: ["Programming", "Database Management", "Networking", "Web Development", "Information Systems"]
    },
    {
      type: "Applied Projects",
      status: "Web Systems",
      title: "Ordering & Inventory Web Systems (Master's Satti & Sarjen)",
      organization: "Hands-On Academic & Real-World Style Builds",
      description:
        "Designed and built web-based ordering and real-time inventory platforms using HTML, CSS, JavaScript, and PHP — connecting customer ordering flows with automated stock level tracking.",
      tags: ["HTML", "CSS", "JavaScript", "PHP", "Database Design"]
    },
    {
      type: "Software Projects",
      status: "Java Builds",
      title: "Java Applications (MartEase & Restaurant Ordering System)",
      organization: "Software Development & System Analysis Practice",
      description:
        "Developed functional Java applications featuring product listings, shopping cart management, checkout logic, and customer order history to strengthen UI logic, OOP design, and data flow.",
      tags: ["Java", "UI Logic", "Data Flow", "System Analysis"]
    },
    {
      type: "Career Focus",
      status: "Next Milestone",
      title: "Growing Toward Full Stack Development",
      organization: "Continuous Learning & Open to Opportunities",
      description:
        "Actively expanding frontend and backend capabilities toward React, Node.js, databases, and cloud services — and welcoming internships, collaborative projects, and developer opportunities.",
      tags: ["Full Stack Path", "Team Collaboration", "Problem Solving"]
    }
  ]
};
