import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertCourseSchema, insertLearningPathSchema, insertSkillAssessmentSchema, insertStudyGroupSchema, insertChatMessageSchema, insertActivitySchema, insertUserProfileSchema, insertAchievementSchema, insertStudyBuddyChatSchema, users, courseEnrollments, courseReviews, platformFeedback, satisfactionSurveys } from "@shared/schema";
import { analyzeDataWithAI } from "./openai";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcrypt";
import { z } from "zod";

// Helper functions for diagnostic quiz
function createSampleQuestions(subject: string) {
  const sampleQuestions = {
    programming: [
      // Python Basics (5 questions)
      {
        id: 1,
        subject: "programming",
        skillArea: "python_basics",
        question: "What is the correct way to define a function in Python?",
        options: ["function myFunc():", "def myFunc():", "def myFunc[]:", "function myFunc[]"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Functions in Python are defined using the 'def' keyword followed by the function name and parentheses."
      },
      {
        id: 2,
        subject: "programming",
        skillArea: "python_basics",
        question: "Which of the following is the correct way to create a list in Python?",
        options: ["list = {1, 2, 3}", "list = [1, 2, 3]", "list = (1, 2, 3)", "list = <1, 2, 3>"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Lists in Python are created using square brackets []."
      },
      {
        id: 3,
        subject: "programming",
        skillArea: "python_basics",
        question: "What does the 'len()' function do in Python?",
        options: ["Returns the length of an object", "Converts to lowercase", "Prints output", "Creates a loop"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "The len() function returns the number of items in an object like strings, lists, tuples."
      },
      {
        id: 4,
        subject: "programming",
        skillArea: "python_basics",
        question: "Which operator is used for exponentiation in Python?",
        options: ["^", "**", "exp", "pow"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "The ** operator is used for exponentiation in Python (e.g., 2**3 = 8)."
      },
      {
        id: 5,
        subject: "programming",
        skillArea: "python_basics",
        question: "What is the output of print(type([]))?",
        options: ["<class 'list'>", "<class 'array'>", "<class 'tuple'>", "<class 'dict'>"],
        correctAnswer: 0,
        difficulty: "intermediate",
        explanation: "[] creates an empty list, and type() returns <class 'list'>."
      },
      
      // JavaScript (5 questions)
      {
        id: 6,
        subject: "programming",
        skillArea: "javascript_basics",
        question: "Which of the following is used to declare a variable in JavaScript?",
        options: ["var", "let", "const", "All of the above"],
        correctAnswer: 3,
        difficulty: "beginner",
        explanation: "JavaScript has three ways to declare variables: var, let, and const, each with different scoping rules."
      },
      {
        id: 7,
        subject: "programming",
        skillArea: "javascript_basics",
        question: "What is the difference between '==' and '===' in JavaScript?",
        options: ["No difference", "=== checks type and value, == only checks value", "== checks type and value, === only checks value", "Both are deprecated"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "=== performs strict equality checking both type and value, while == performs loose equality with type coercion."
      },
      {
        id: 8,
        subject: "programming",
        skillArea: "javascript_basics",
        question: "How do you create an array in JavaScript?",
        options: ["var arr = {}", "var arr = []", "var arr = ()", "var arr = <>"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Arrays in JavaScript are created using square brackets []."
      },
      {
        id: 9,
        subject: "programming",
        skillArea: "javascript_basics",
        question: "What does 'this' keyword refer to in JavaScript?",
        options: ["The current function", "The global object", "The object that owns the function", "The previous object"],
        correctAnswer: 2,
        difficulty: "intermediate",
        explanation: "The 'this' keyword refers to the object that is executing the current function."
      },
      {
        id: 10,
        subject: "programming",
        skillArea: "javascript_basics",
        question: "Which method is used to add an element to the end of an array?",
        options: ["push()", "add()", "append()", "insert()"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "The push() method adds one or more elements to the end of an array."
      },
      
      // Data Structures & Algorithms (5 questions)
      {
        id: 11,
        subject: "programming",
        skillArea: "data_structures",
        question: "What is the time complexity of accessing an element in an array by index?",
        options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
        correctAnswer: 0,
        difficulty: "intermediate",
        explanation: "Array access by index is O(1) constant time because arrays provide direct memory access."
      },
      {
        id: 12,
        subject: "programming",
        skillArea: "data_structures",
        question: "Which data structure follows LIFO (Last In, First Out) principle?",
        options: ["Queue", "Stack", "Array", "Linked List"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Stack follows LIFO principle where the last element added is the first one to be removed."
      },
      {
        id: 13,
        subject: "programming",
        skillArea: "data_structures",
        question: "What is the average time complexity of binary search?",
        options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
        correctAnswer: 2,
        difficulty: "intermediate",
        explanation: "Binary search has O(log n) time complexity as it divides the search space in half each iteration."
      },
      {
        id: 14,
        subject: "programming",
        skillArea: "data_structures",
        question: "Which sorting algorithm has the best average-case time complexity?",
        options: ["Bubble Sort", "Selection Sort", "Quick Sort", "Insertion Sort"],
        correctAnswer: 2,
        difficulty: "advanced",
        explanation: "Quick Sort has O(n log n) average-case time complexity, which is optimal for comparison-based sorting."
      },
      {
        id: 15,
        subject: "programming",
        skillArea: "data_structures",
        question: "What is a hash table's average time complexity for insertion?",
        options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
        correctAnswer: 0,
        difficulty: "intermediate",
        explanation: "Hash tables provide O(1) average time complexity for insertion, search, and deletion operations."
      },
      
      // Object-Oriented Programming (5 questions)
      {
        id: 16,
        subject: "programming",
        skillArea: "oop_concepts",
        question: "What is encapsulation in OOP?",
        options: ["Creating multiple objects", "Hiding internal implementation details", "Inheriting from parent class", "Overriding methods"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Encapsulation is the practice of hiding internal implementation details and exposing only necessary interfaces."
      },
      {
        id: 17,
        subject: "programming",
        skillArea: "oop_concepts",
        question: "Which OOP principle allows a child class to inherit properties from a parent class?",
        options: ["Polymorphism", "Encapsulation", "Inheritance", "Abstraction"],
        correctAnswer: 2,
        difficulty: "beginner",
        explanation: "Inheritance allows a class to inherit properties and methods from another class."
      },
      {
        id: 18,
        subject: "programming",
        skillArea: "oop_concepts",
        question: "What is polymorphism in OOP?",
        options: ["Having multiple constructors", "Objects taking multiple forms", "Creating multiple classes", "Using multiple inheritance"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Polymorphism allows objects of different types to be treated as objects of a common base type."
      },
      {
        id: 19,
        subject: "programming",
        skillArea: "oop_concepts",
        question: "What is method overriding?",
        options: ["Creating new methods", "Redefining inherited methods", "Calling parent methods", "Deleting methods"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Method overriding allows a subclass to provide a specific implementation of a method defined in its parent class."
      },
      {
        id: 20,
        subject: "programming",
        skillArea: "oop_concepts",
        question: "What is the purpose of a constructor in OOP?",
        options: ["To destroy objects", "To initialize objects", "To copy objects", "To compare objects"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "A constructor is a special method used to initialize objects when they are created."
      }
    ],
    
    data_science: [
      // Statistics (5 questions)
      {
        id: 21,
        subject: "data_science",
        skillArea: "statistics",
        question: "What does a p-value represent in statistical testing?",
        options: ["The probability the null hypothesis is true", "The probability of observing results as extreme as those observed", "The confidence level", "The effect size"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "A p-value represents the probability of observing results as extreme as those observed, assuming the null hypothesis is true."
      },
      {
        id: 22,
        subject: "data_science",
        skillArea: "statistics",
        question: "What is the difference between population and sample?",
        options: ["No difference", "Population is larger than sample", "Population includes all data, sample is a subset", "Sample is more accurate"],
        correctAnswer: 2,
        difficulty: "beginner",
        explanation: "Population refers to the entire group being studied, while a sample is a subset of the population."
      },
      {
        id: 23,
        subject: "data_science",
        skillArea: "statistics",
        question: "What does standard deviation measure?",
        options: ["Central tendency", "Spread of data", "Correlation", "Probability"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Standard deviation measures how spread out the data points are from the mean."
      },
      {
        id: 24,
        subject: "data_science",
        skillArea: "statistics",
        question: "What is Type I error in hypothesis testing?",
        options: ["Accepting false null hypothesis", "Rejecting true null hypothesis", "Incorrect sample size", "Wrong test statistic"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Type I error occurs when we reject a null hypothesis that is actually true (false positive)."
      },
      {
        id: 25,
        subject: "data_science",
        skillArea: "statistics",
        question: "What is the correlation coefficient range?",
        options: ["0 to 1", "-1 to 1", "0 to 100", "-100 to 100"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Correlation coefficient ranges from -1 (perfect negative correlation) to 1 (perfect positive correlation)."
      },
      
      // Machine Learning (5 questions)
      {
        id: 26,
        subject: "data_science",
        skillArea: "machine_learning",
        question: "Which algorithm is best suited for linear regression problems?",
        options: ["Decision Trees", "Linear Regression", "K-Means Clustering", "Neural Networks"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Linear Regression is specifically designed for predicting continuous target variables with linear relationships."
      },
      {
        id: 27,
        subject: "data_science",
        skillArea: "machine_learning",
        question: "What is overfitting in machine learning?",
        options: ["Model performs well on all data", "Model memorizes training data but fails on new data", "Model is too simple", "Model has too few parameters"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Overfitting occurs when a model learns the training data too well, including noise, and fails to generalize."
      },
      {
        id: 28,
        subject: "data_science",
        skillArea: "machine_learning",
        question: "What is the purpose of cross-validation?",
        options: ["To increase model complexity", "To evaluate model performance", "To reduce training time", "To add more features"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Cross-validation is used to assess how well a model will generalize to new, unseen data."
      },
      {
        id: 29,
        subject: "data_science",
        skillArea: "machine_learning",
        question: "Which is an unsupervised learning algorithm?",
        options: ["Linear Regression", "Decision Trees", "K-Means Clustering", "Support Vector Machines"],
        correctAnswer: 2,
        difficulty: "beginner",
        explanation: "K-Means Clustering is unsupervised as it finds patterns in data without labeled examples."
      },
      {
        id: 30,
        subject: "data_science",
        skillArea: "machine_learning",
        question: "What is feature scaling in machine learning?",
        options: ["Adding new features", "Removing features", "Normalizing feature ranges", "Creating polynomial features"],
        correctAnswer: 2,
        difficulty: "intermediate",
        explanation: "Feature scaling normalizes the range of features so they contribute equally to model training."
      },
      
      // Data Analysis (5 questions)
      {
        id: 31,
        subject: "data_science",
        skillArea: "data_analysis",
        question: "What is pandas primarily used for?",
        options: ["Machine learning", "Data manipulation and analysis", "Data visualization", "Deep learning"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Pandas is a Python library primarily used for data manipulation and analysis with DataFrames."
      },
      {
        id: 32,
        subject: "data_science",
        skillArea: "data_analysis",
        question: "What does SQL stand for?",
        options: ["Structured Query Language", "Statistical Query Language", "Simple Query Language", "Standard Query Language"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "SQL stands for Structured Query Language, used for managing relational databases."
      },
      {
        id: 33,
        subject: "data_science",
        skillArea: "data_analysis",
        question: "What is the purpose of data cleaning?",
        options: ["To increase data size", "To remove errors and inconsistencies", "To add new columns", "To create backups"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Data cleaning involves identifying and correcting errors, inconsistencies, and missing values in datasets."
      },
      {
        id: 34,
        subject: "data_science",
        skillArea: "data_analysis",
        question: "Which chart type is best for showing correlation between two variables?",
        options: ["Bar chart", "Pie chart", "Scatter plot", "Line chart"],
        correctAnswer: 2,
        difficulty: "beginner",
        explanation: "Scatter plots are ideal for visualizing the relationship between two continuous variables."
      },
      {
        id: 35,
        subject: "data_science",
        skillArea: "data_analysis",
        question: "What is ETL in data processing?",
        options: ["Extract, Transform, Load", "Evaluate, Test, Learn", "Estimate, Train, Learn", "Export, Transfer, Link"],
        correctAnswer: 0,
        difficulty: "intermediate",
        explanation: "ETL stands for Extract, Transform, Load - a process for moving data from source to destination."
      },
      
      // Deep Learning (5 questions)
      {
        id: 36,
        subject: "data_science",
        skillArea: "deep_learning",
        question: "What is a neural network?",
        options: ["A type of database", "A network of interconnected nodes", "A programming language", "A data format"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "A neural network is a computational model inspired by biological neural networks, consisting of interconnected nodes."
      },
      {
        id: 37,
        subject: "data_science",
        skillArea: "deep_learning",
        question: "What is backpropagation?",
        options: ["Forward pass through network", "Algorithm for training neural networks", "Data preprocessing step", "Model evaluation method"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Backpropagation is an algorithm used to train neural networks by propagating errors backwards through the network."
      },
      {
        id: 38,
        subject: "data_science",
        skillArea: "deep_learning",
        question: "What is a CNN commonly used for?",
        options: ["Text processing", "Image recognition", "Time series analysis", "Database queries"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Convolutional Neural Networks (CNNs) are particularly effective for image recognition and computer vision tasks."
      },
      {
        id: 39,
        subject: "data_science",
        skillArea: "deep_learning",
        question: "What is the vanishing gradient problem?",
        options: ["Gradients become too large", "Gradients become very small in deep networks", "No gradients computed", "Gradients are unstable"],
        correctAnswer: 1,
        difficulty: "advanced",
        explanation: "Vanishing gradient problem occurs when gradients become exponentially small in deep networks, making training difficult."
      },
      {
        id: 40,
        subject: "data_science",
        skillArea: "deep_learning",
        question: "What is transfer learning?",
        options: ["Moving data between systems", "Using pre-trained models for new tasks", "Learning multiple tasks", "Transferring code"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Transfer learning involves using knowledge from pre-trained models to solve related but different tasks."
      }
    ],
    
    cybersecurity: [
      // Network Security (5 questions)
      {
        id: 41,
        subject: "cybersecurity",
        skillArea: "network_security",
        question: "What is the primary purpose of a firewall?",
        options: ["Data encryption", "Network traffic filtering", "Password management", "Data backup"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Firewalls primarily filter network traffic based on predetermined security rules to protect networks."
      },
      {
        id: 42,
        subject: "cybersecurity",
        skillArea: "network_security",
        question: "What does VPN stand for?",
        options: ["Virtual Private Network", "Very Private Network", "Verified Public Network", "Variable Protocol Network"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "VPN stands for Virtual Private Network, which creates secure connections over public networks."
      },
      {
        id: 43,
        subject: "cybersecurity",
        skillArea: "network_security",
        question: "What is a DDoS attack?",
        options: ["Data theft", "Distributed Denial of Service", "Database corruption", "Device malware"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "DDoS (Distributed Denial of Service) attack overwhelms a system with traffic from multiple sources."
      },
      {
        id: 44,
        subject: "cybersecurity",
        skillArea: "network_security",
        question: "Which port is commonly used for HTTPS?",
        options: ["80", "443", "22", "21"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Port 443 is the standard port for HTTPS (HTTP Secure) traffic."
      },
      {
        id: 45,
        subject: "cybersecurity",
        skillArea: "network_security",
        question: "What is network segmentation?",
        options: ["Dividing network into smaller parts", "Combining networks", "Encrypting network traffic", "Monitoring network speed"],
        correctAnswer: 0,
        difficulty: "intermediate",
        explanation: "Network segmentation divides a network into smaller, isolated segments to improve security and performance."
      },
      
      // Cryptography (5 questions)
      {
        id: 46,
        subject: "cybersecurity",
        skillArea: "cryptography",
        question: "What is the difference between symmetric and asymmetric encryption?",
        options: ["No difference", "Symmetric uses one key, asymmetric uses two keys", "Asymmetric is faster", "Symmetric is more secure"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Symmetric encryption uses one key for both encryption and decryption, while asymmetric uses a key pair."
      },
      {
        id: 47,
        subject: "cybersecurity",
        skillArea: "cryptography",
        question: "What is a hash function used for?",
        options: ["Encryption", "Creating fixed-size outputs from input", "Key generation", "Data compression"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Hash functions convert input data into fixed-size strings, commonly used for data integrity verification."
      },
      {
        id: 48,
        subject: "cybersecurity",
        skillArea: "cryptography",
        question: "What is PKI?",
        options: ["Public Key Infrastructure", "Private Key Integration", "Password Key Interface", "Protected Key Installation"],
        correctAnswer: 0,
        difficulty: "intermediate",
        explanation: "PKI (Public Key Infrastructure) is a framework for managing digital keys and certificates."
      },
      {
        id: 49,
        subject: "cybersecurity",
        skillArea: "cryptography",
        question: "What is a digital signature used for?",
        options: ["Encryption", "Authentication and non-repudiation", "Data compression", "Password storage"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Digital signatures provide authentication, integrity, and non-repudiation for digital documents."
      },
      {
        id: 50,
        subject: "cybersecurity",
        skillArea: "cryptography",
        question: "Which is considered a strong encryption algorithm?",
        options: ["DES", "AES", "ROT13", "Caesar cipher"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "AES (Advanced Encryption Standard) is currently considered a strong and widely used encryption algorithm."
      },
      
      // Security Threats (5 questions)
      {
        id: 51,
        subject: "cybersecurity",
        skillArea: "security_threats",
        question: "What is phishing?",
        options: ["Hardware attack", "Social engineering attack via fake communications", "Network intrusion", "Malware infection"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Phishing is a social engineering attack that uses fake communications to steal sensitive information."
      },
      {
        id: 52,
        subject: "cybersecurity",
        skillArea: "security_threats",
        question: "What is malware?",
        options: ["Malicious software", "Network protocol", "Security tool", "Encryption method"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "Malware is malicious software designed to damage, disrupt, or gain unauthorized access to systems."
      },
      {
        id: 53,
        subject: "cybersecurity",
        skillArea: "security_threats",
        question: "What is a zero-day vulnerability?",
        options: ["A patched security flaw", "An unknown security flaw", "A network outage", "A password breach"],
        correctAnswer: 1,
        difficulty: "advanced",
        explanation: "A zero-day vulnerability is a security flaw unknown to security vendors and without available patches."
      },
      {
        id: 54,
        subject: "cybersecurity",
        skillArea: "security_threats",
        question: "What is ransomware?",
        options: ["Free software", "Malware that encrypts files for ransom", "Antivirus program", "Network monitoring tool"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Ransomware is malware that encrypts victim's files and demands payment for the decryption key."
      },
      {
        id: 55,
        subject: "cybersecurity",
        skillArea: "security_threats",
        question: "What is social engineering?",
        options: ["Building social networks", "Manipulating people to reveal information", "Engineering software", "Social media management"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Social engineering manipulates people psychologically to divulge confidential information or perform actions."
      },
      
      // Incident Response (5 questions)
      {
        id: 56,
        subject: "cybersecurity",
        skillArea: "incident_response",
        question: "What is the first step in incident response?",
        options: ["Recovery", "Detection and analysis", "Containment", "Post-incident review"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Detection and analysis is the first step to identify and understand the security incident."
      },
      {
        id: 57,
        subject: "cybersecurity",
        skillArea: "incident_response",
        question: "What is forensic analysis in cybersecurity?",
        options: ["Network design", "Investigating security incidents", "Installing security tools", "Training users"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Forensic analysis involves investigating security incidents to understand what happened and gather evidence."
      },
      {
        id: 58,
        subject: "cybersecurity",
        skillArea: "incident_response",
        question: "What is containment in incident response?",
        options: ["Preventing incident spread", "Documenting incidents", "Training staff", "Updating software"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "Containment aims to prevent the security incident from spreading and causing further damage."
      },
      {
        id: 59,
        subject: "cybersecurity",
        skillArea: "incident_response",
        question: "What is a security playbook?",
        options: ["Security training material", "Predefined response procedures", "Security software", "Network diagram"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "A security playbook contains predefined procedures and steps for responding to specific security incidents."
      },
      {
        id: 60,
        subject: "cybersecurity",
        skillArea: "incident_response",
        question: "What should be done after incident recovery?",
        options: ["Nothing", "Post-incident review and lessons learned", "Immediate system upgrade", "Staff replacement"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Post-incident review analyzes the response to identify improvements and prevent future incidents."
      }
    ],
    
    cloud_computing: [
      // AWS Basics (5 questions)
      {
        id: 61,
        subject: "cloud_computing",
        skillArea: "aws_basics",
        question: "What does EC2 stand for in AWS?",
        options: ["Elastic Compute Cloud", "Enhanced Cloud Computing", "Elastic Container Cloud", "Enhanced Compute Center"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "EC2 stands for Elastic Compute Cloud, which provides scalable virtual servers in the cloud."
      },
      {
        id: 62,
        subject: "cloud_computing",
        skillArea: "aws_basics",
        question: "What is AWS S3 primarily used for?",
        options: ["Computing power", "Object storage", "Database management", "Network routing"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "S3 (Simple Storage Service) is AWS's object storage service for storing and retrieving data."
      },
      {
        id: 63,
        subject: "cloud_computing",
        skillArea: "aws_basics",
        question: "What is an AWS VPC?",
        options: ["Virtual Private Cloud", "Very Powerful Computer", "Virtual Processing Center", "Verified Public Cloud"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "VPC (Virtual Private Cloud) allows you to create isolated network environments in AWS."
      },
      {
        id: 64,
        subject: "cloud_computing",
        skillArea: "aws_basics",
        question: "What is AWS Lambda?",
        options: ["Database service", "Serverless computing service", "Storage service", "Monitoring service"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "AWS Lambda is a serverless computing service that runs code without managing servers."
      },
      {
        id: 65,
        subject: "cloud_computing",
        skillArea: "aws_basics",
        question: "What is the AWS shared responsibility model?",
        options: ["AWS handles everything", "Customer handles everything", "Security responsibilities are shared", "Only applies to storage"],
        correctAnswer: 2,
        difficulty: "intermediate",
        explanation: "The shared responsibility model divides security responsibilities between AWS and the customer."
      },
      
      // Cloud Architecture (5 questions)
      {
        id: 66,
        subject: "cloud_computing",
        skillArea: "cloud_architecture",
        question: "What is horizontal scaling?",
        options: ["Adding more power to existing servers", "Adding more servers", "Reducing server count", "Changing server location"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Horizontal scaling involves adding more servers to handle increased load."
      },
      {
        id: 67,
        subject: "cloud_computing",
        skillArea: "cloud_architecture",
        question: "What is a microservices architecture?",
        options: ["Single large application", "Small independent services", "Miniature computers", "Reduced functionality"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Microservices architecture breaks applications into small, independent services that communicate via APIs."
      },
      {
        id: 68,
        subject: "cloud_computing",
        skillArea: "cloud_architecture",
        question: "What is load balancing?",
        options: ["Reducing server load", "Distributing traffic across servers", "Balancing server costs", "Managing server weights"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Load balancing distributes incoming traffic across multiple servers to ensure reliability and performance."
      },
      {
        id: 69,
        subject: "cloud_computing",
        skillArea: "cloud_architecture",
        question: "What is auto-scaling?",
        options: ["Manual server adjustment", "Automatic resource adjustment based on demand", "Fixed resource allocation", "Server downsizing"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Auto-scaling automatically adjusts computing resources based on current demand and predefined rules."
      },
      {
        id: 70,
        subject: "cloud_computing",
        skillArea: "cloud_architecture",
        question: "What is a CDN?",
        options: ["Cloud Database Network", "Content Delivery Network", "Computer Data Network", "Centralized Data Node"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "CDN (Content Delivery Network) distributes content globally to reduce latency and improve performance."
      },
      
      // DevOps (5 questions)
      {
        id: 71,
        subject: "cloud_computing",
        skillArea: "devops",
        question: "What is CI/CD?",
        options: ["Cloud Infrastructure/Cloud Deployment", "Continuous Integration/Continuous Deployment", "Computer Integration/Code Development", "Central Intelligence/Central Database"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "CI/CD stands for Continuous Integration/Continuous Deployment, automating code integration and deployment."
      },
      {
        id: 72,
        subject: "cloud_computing",
        skillArea: "devops",
        question: "What is Docker used for?",
        options: ["Database management", "Containerization", "Network monitoring", "File storage"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Docker is a platform for containerizing applications, making them portable and consistent across environments."
      },
      {
        id: 73,
        subject: "cloud_computing",
        skillArea: "devops",
        question: "What is Kubernetes?",
        options: ["Programming language", "Container orchestration platform", "Database system", "Monitoring tool"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Kubernetes is a container orchestration platform for automating deployment, scaling, and management of containers."
      },
      {
        id: 74,
        subject: "cloud_computing",
        skillArea: "devops",
        question: "What is Infrastructure as Code (IaC)?",
        options: ["Writing application code", "Managing infrastructure through code", "Code documentation", "Software testing"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "IaC manages and provisions infrastructure through machine-readable definition files rather than manual processes."
      },
      {
        id: 75,
        subject: "cloud_computing",
        skillArea: "devops",
        question: "What is the purpose of version control in DevOps?",
        options: ["Track code changes", "Monitor performance", "Manage servers", "Store databases"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "Version control tracks changes to code over time, enabling collaboration and rollback capabilities."
      },
      
      // Cloud Security (5 questions)
      {
        id: 76,
        subject: "cloud_computing",
        skillArea: "cloud_security",
        question: "What is IAM in cloud computing?",
        options: ["Internet Access Management", "Identity and Access Management", "Integrated Application Management", "Infrastructure Asset Management"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "IAM (Identity and Access Management) controls who can access what resources in cloud environments."
      },
      {
        id: 77,
        subject: "cloud_computing",
        skillArea: "cloud_security",
        question: "What is encryption at rest?",
        options: ["Encrypting data in transit", "Encrypting stored data", "Encrypting network traffic", "Encrypting applications"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Encryption at rest protects data while it's stored on disk or in databases."
      },
      {
        id: 78,
        subject: "cloud_computing",
        skillArea: "cloud_security",
        question: "What is multi-factor authentication (MFA)?",
        options: ["Single password", "Multiple authentication methods", "Multiple users", "Multiple applications"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "MFA requires multiple forms of verification to authenticate user identity, enhancing security."
      },
      {
        id: 79,
        subject: "cloud_computing",
        skillArea: "cloud_security",
        question: "What is a security group in cloud computing?",
        options: ["Group of security professionals", "Virtual firewall rules", "Security training group", "Backup security system"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Security groups act as virtual firewalls controlling inbound and outbound traffic to cloud resources."
      },
      {
        id: 80,
        subject: "cloud_computing",
        skillArea: "cloud_security",
        question: "What is the principle of least privilege?",
        options: ["Give maximum access", "Give minimum necessary access", "Give equal access to all", "Give temporary access"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "Principle of least privilege grants users only the minimum access rights needed to perform their functions."
      }
    ]
  };

  return (sampleQuestions as any)[subject] || [];
}

async function analyzeQuizResults(subject: string, questions: any[], answers: any[]) {
  let correctAnswers = 0;
  const skillScores: Record<string, { correct: number; total: number }> = {};
  
  answers.forEach((answer) => {
    const question = questions.find(q => q.id === answer.questionId);
    if (question) {
      const skillArea = question.skillArea;
      if (!skillScores[skillArea]) {
        skillScores[skillArea] = { correct: 0, total: 0 };
      }
      skillScores[skillArea].total++;
      
      if (answer.answerIndex === question.correctAnswer) {
        correctAnswers++;
        skillScores[skillArea].correct++;
      }
    }
  });
  
  const overallScore = Math.round((correctAnswers / questions.length) * 100);
  
  // Calculate skill levels (0-10 scale)
  const skillLevels: Record<string, number> = {};
  Object.entries(skillScores).forEach(([skill, scores]) => {
    skillLevels[skill] = Math.round((scores.correct / scores.total) * 10);
  });
  
  // Determine weak and strong areas
  const weakAreas = Object.entries(skillLevels)
    .filter(([_, level]) => level < 6)
    .map(([skill, _]) => skill);
  
  const strongAreas = Object.entries(skillLevels)
    .filter(([_, level]) => level >= 8)
    .map(([skill, _]) => skill);
  
  // Generate AI recommendations
  const aiRecommendations = {
    suggestedCourses: generateCourseRecommendations(subject, weakAreas, overallScore),
    focusAreas: weakAreas.slice(0, 3),
    difficulty: overallScore >= 80 ? "Advanced" : overallScore >= 60 ? "Intermediate" : "Beginner",
    estimatedLearningPath: generateLearningPath(subject, overallScore, weakAreas)
  };
  
  return {
    correctAnswers,
    overallScore,
    skillLevels,
    weakAreas,
    strongAreas,
    aiRecommendations
  };
}

function generateCourseRecommendations(subject: string, weakAreas: string[], score: number) {
  const courseMap: Record<string, string[]> = {
    programming: [
      "Python Fundamentals",
      "JavaScript Essentials", 
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "Web Development Bootcamp"
    ],
    data_science: [
      "Statistics for Data Science",
      "Machine Learning Fundamentals",
      "Python for Data Analysis",
      "Deep Learning Concepts",
      "Data Visualization"
    ],
    cybersecurity: [
      "Network Security Basics",
      "Ethical Hacking",
      "Security Risk Management",
      "Cryptography Fundamentals",
      "Incident Response"
    ],
    cloud_computing: [
      "AWS Cloud Practitioner",
      "Azure Fundamentals",
      "DevOps Essentials",
      "Container Technologies",
      "Infrastructure as Code"
    ]
  };
  
  return courseMap[subject]?.slice(0, 3) || [];
}

function generateLearningPath(subject: string, score: number, weakAreas: string[]) {
  if (score < 50) {
    return `Start with foundational concepts in ${subject}. Focus on basic principles and hands-on practice.`;
  } else if (score < 75) {
    return `Build on your existing knowledge by diving deeper into ${weakAreas.join(', ')}. Practice with real-world projects.`;
  } else {
    return `You have strong fundamentals! Focus on advanced topics and specialized areas to become an expert in ${subject}.`;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Public diagnostic quiz endpoints (must be before auth setup)
  app.get('/api/diagnostic-quiz/questions/:subject', async (req, res) => {
    try {
      const { subject } = req.params;
      console.log("Fetching questions for subject:", subject);
      const questions = createSampleQuestions(subject);
      
      if (questions.length === 0) {
        return res.status(400).json({ message: "Invalid subject" });
      }
      
      // Remove correct answers from response for security
      const questionsWithoutAnswers = questions.map((q: any) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        skillArea: q.skillArea,
        difficulty: q.difficulty
      }));
      
      console.log("Sample questions created:", questionsWithoutAnswers.length);
      res.json(questionsWithoutAnswers);
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ message: "Failed to fetch quiz questions" });
    }
  });

  app.post('/api/diagnostic-quiz/submit', async (req, res) => {
    try {
      const { subject, answers } = req.body;
      const userId = 'demo-user-123'; // In demo mode, always use demo user
      
      if (!subject || !answers || !Array.isArray(answers)) {
        return res.status(400).json({ message: "Subject and answers are required" });
      }
      
      const questions = createSampleQuestions(subject);
      
      if (questions.length === 0) {
        return res.status(400).json({ message: "Invalid subject" });
      }
      
      const analysis = await analyzeQuizResults(subject, questions, answers);
      
      // Save quiz result to database (simplified for demo)
      const quizResult = {
        subject,
        totalQuestions: questions.length,
        correctAnswers: analysis.correctAnswers,
        overallScore: analysis.overallScore,
        skillLevels: analysis.skillLevels,
        weakAreas: analysis.weakAreas,
        strongAreas: analysis.strongAreas,
        aiRecommendations: analysis.aiRecommendations
      };

      res.json(quizResult);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      res.status(500).json({ message: "Failed to submit quiz" });
    }
  });

  app.get('/api/diagnostic-quiz/status', async (req, res) => {
    try {
      // For demo purposes, always return completed status
      res.json({ hasCompletedQuiz: true });
    } catch (error) {
      console.error("Error checking quiz status:", error);
      res.status(500).json({ message: "Failed to check quiz status" });
    }
  });

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Get the demo user from the database
      const user = await storage.getUser('demo-user-123');
      if (user) {
        res.json(user);
      } else {
        // Create demo user if it doesn't exist
        const newUser = await storage.upsertUser({
          id: 'demo-user-123',
          email: 'demo@adaptivelearn.com',
          firstName: 'Demo',
          lastName: 'User',
          profileImageUrl: null
        });
        res.json(newUser);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Courses endpoints
  app.get('/api/courses', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const courses = await storage.getCourses(userId);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseData = insertCourseSchema.parse({
        ...req.body,
        userId,
      });
      
      const course = await storage.createCourse(courseData);
      
      // Award XP for course creation
      await storage.updateUserXP(userId, 25);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_created',
        description: `Created new course: ${course.title}`,
        metadata: { courseId: course.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.put('/api/courses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = parseInt(req.params.id);
      
      // Verify ownership
      const existingCourse = await storage.getCourse(courseId);
      if (!existingCourse || existingCourse.userId !== userId) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      const updateData = insertCourseSchema.partial().parse(req.body);
      const course = await storage.updateCourse(courseId, updateData);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_updated',
        description: `Updated course: ${course.title}`,
        metadata: { courseId: course.id },
      });
      
      res.json(course);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  app.delete('/api/courses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = parseInt(req.params.id);
      
      // Verify ownership
      const existingCourse = await storage.getCourse(courseId);
      if (!existingCourse || existingCourse.userId !== userId) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      await storage.deleteCourse(courseId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_deleted',
        description: `Deleted course: ${existingCourse.title}`,
        metadata: { courseId },
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting course:", error);
      res.status(500).json({ message: "Failed to delete course" });
    }
  });

  // Learning paths endpoints
  app.get('/api/learning-paths', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const learningPaths = await storage.getLearningPaths(userId);
      res.json(learningPaths);
    } catch (error) {
      console.error("Error fetching learning paths:", error);
      res.status(500).json({ message: "Failed to fetch learning paths" });
    }
  });

  app.post('/api/learning-paths', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const learningPathData = insertLearningPathSchema.parse({
        ...req.body,
        userId,
      });
      
      const learningPath = await storage.createLearningPath(learningPathData);
      
      // Award XP for learning path creation
      await storage.updateUserXP(userId, 30);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'learning_path_created',
        description: `Created new learning path: ${learningPath.title}`,
        metadata: { learningPathId: learningPath.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(learningPath);
    } catch (error) {
      console.error("Error creating learning path:", error);
      res.status(500).json({ message: "Failed to create learning path" });
    }
  });

  // Skill assessment endpoints
  app.get('/api/skill-assessments', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const assessments = await storage.getSkillAssessments(userId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching skill assessments:", error);
      res.status(500).json({ message: "Failed to fetch skill assessments" });
    }
  });

  app.post('/api/skill-assessments', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      
      // Convert string levels to numbers
      const levelMapping = {
        'Beginner': 3,
        'Intermediate': 6,
        'Advanced': 9
      };
      
      const assessmentData = insertSkillAssessmentSchema.parse({
        ...req.body,
        userId,
        currentLevel: levelMapping[req.body.currentLevel as keyof typeof levelMapping] || 3,
        targetLevel: levelMapping[req.body.targetLevel as keyof typeof levelMapping] || 6,
      });
      
      const assessment = await storage.createSkillAssessment(assessmentData);
      
      // Award XP for skill assessment
      await storage.updateUserXP(userId, 20);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'skill_assessed',
        description: `Assessed skill: ${assessment.skillName}`,
        metadata: { assessmentId: assessment.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(assessment);
    } catch (error) {
      console.error("Error creating skill assessment:", error);
      res.status(500).json({ message: "Failed to create skill assessment" });
    }
  });

  app.patch('/api/skill-assessments/:id', async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = 'demo-user-123';
      
      // Convert string levels to numbers if provided
      const levelMapping = {
        'Beginner': 3,
        'Intermediate': 6,
        'Advanced': 9
      };
      
      const updateData = { ...req.body };
      
      // Convert currentLevel if it's a string
      if (updateData.currentLevel && typeof updateData.currentLevel === 'string') {
        updateData.currentLevel = levelMapping[updateData.currentLevel as keyof typeof levelMapping];
      }
      
      // Convert targetLevel if it's a string
      if (updateData.targetLevel && typeof updateData.targetLevel === 'string') {
        updateData.targetLevel = levelMapping[updateData.targetLevel as keyof typeof levelMapping];
      }
      
      const updatedAssessment = await storage.updateSkillAssessment(parseInt(id), updateData);
      
      // Award XP for quiz completion
      await storage.updateUserXP(userId, 15);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'quiz_completed',
        description: `Completed quiz for ${updatedAssessment.skillName} - Score: ${updateData.score || 'N/A'}%`,
        metadata: { assessmentId: updatedAssessment.id, score: updateData.score },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(updatedAssessment);
    } catch (error) {
      console.error("Error updating skill assessment:", error);
      res.status(500).json({ message: "Failed to update skill assessment" });
    }
  });

  // Initialize sample data endpoint
  app.post('/api/initialize-sample-data', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      
      // Check if user already has data
      const existingCourses = await storage.getCourses(userId);
      if (existingCourses.length > 0) {
        return res.json({ message: "Sample data already exists" });
      }

      // Create sample courses
      const sampleCourses = [
        {
          userId,
          title: "Python for Beginners",
          description: "Master Python programming from basics to advanced concepts. Perfect for beginners starting their coding journey.",
          category: "Programming",
          difficulty: "Beginner",
          estimatedDuration: "10 weeks",
          completionRate: 0.75,
          skills: ["Python", "Programming Fundamentals", "Data Types", "Control Structures"]
        },
        {
          userId,
          title: "Java Programming Essentials",
          description: "Learn Java programming language, object-oriented programming, and enterprise application development.",
          category: "Programming",
          difficulty: "Intermediate",
          estimatedDuration: "12 weeks",
          completionRate: 0.45,
          skills: ["Java", "OOP", "Spring Framework", "Enterprise Development"]
        },
        {
          userId,
          title: "Artificial Intelligence Fundamentals",
          description: "Explore AI concepts, machine learning algorithms, and practical applications in modern technology.",
          category: "Artificial Intelligence",
          difficulty: "Intermediate",
          estimatedDuration: "14 weeks",
          completionRate: 0.30,
          skills: ["Machine Learning", "Neural Networks", "Deep Learning", "AI Ethics"]
        },
        {
          userId,
          title: "Cloud Computing with AWS",
          description: "Master Amazon Web Services, cloud architecture, and DevOps practices for scalable applications.",
          category: "Cloud Computing",
          difficulty: "Intermediate",
          estimatedDuration: "16 weeks",
          completionRate: 0.20,
          skills: ["AWS", "Cloud Architecture", "DevOps", "Serverless Computing"]
        },
        {
          userId,
          title: "Cybersecurity Fundamentals",
          description: "Learn security principles, threat detection, and protective measures for IT infrastructure.",
          category: "Cybersecurity",
          difficulty: "Beginner",
          estimatedDuration: "8 weeks",
          completionRate: 0.60,
          skills: ["Network Security", "Ethical Hacking", "Risk Assessment", "Security Protocols"]
        },
        {
          userId,
          title: "Database Design and SQL",
          description: "Master database concepts, SQL queries, and database administration for enterprise systems.",
          category: "Database",
          difficulty: "Beginner",
          estimatedDuration: "6 weeks",
          completionRate: 0.85,
          skills: ["SQL", "Database Design", "MySQL", "Data Modeling"]
        }
      ];

      // Create sample learning paths
      const sampleLearningPaths = [
        {
          userId,
          title: "Software Developer Career Path",
          description: "Complete journey from programming fundamentals to enterprise development",
          difficulty: "Beginner to Advanced",
          estimatedDuration: "8 months",
          progress: 0.35,
          skills: ["Python", "Java", "Database Design", "Software Architecture"]
        },
        {
          userId,
          title: "AI & Machine Learning Specialist",
          description: "Master artificial intelligence, machine learning, and data science concepts",
          difficulty: "Intermediate",
          estimatedDuration: "6 months",
          progress: 0.25,
          skills: ["Python", "Machine Learning", "Deep Learning", "Data Analysis"]
        },
        {
          userId,
          title: "Cloud & DevOps Engineer",
          description: "Learn cloud computing, infrastructure automation, and DevOps practices",
          difficulty: "Intermediate",
          estimatedDuration: "5 months",
          progress: 0.15,
          skills: ["AWS", "DevOps", "Cloud Architecture", "Automation"]
        }
      ];

      // Create sample study groups
      const sampleStudyGroups = [
        {
          userId,
          name: "Python Learning Circle",
          description: "Weekly study group for Python programming fundamentals and best practices",
          category: "Programming",
          level: "Beginner",
          memberCount: 12,
          maxMembers: 20,
          meetingDay: "Tuesday",
          isActive: true
        },
        {
          userId,
          name: "AI/ML Research Group",
          description: "Advanced machine learning and artificial intelligence discussions and projects",
          category: "Artificial Intelligence",
          level: "Advanced",
          memberCount: 8,
          maxMembers: 15,
          meetingDay: "Friday",
          isActive: true
        },
        {
          userId,
          name: "Cloud DevOps Practitioners",
          description: "Hands-on learning for cloud infrastructure and DevOps automation",
          category: "Cloud Computing",
          level: "Intermediate",
          memberCount: 15,
          maxMembers: 25,
          meetingDay: "Thursday",
          isActive: true
        }
      ];

      for (const studyGroup of sampleStudyGroups) {
        await storage.createStudyGroup(studyGroup);
      }

      // Create sample skill assessments
      const sampleAssessments = [
        {
          userId,
          skillName: "Python Programming",
          currentLevel: 8,
          targetLevel: 10,
          lastAssessed: new Date(),
          category: "Programming"
        },
        {
          userId,
          skillName: "Java Development",
          currentLevel: 6,
          targetLevel: 9,
          lastAssessed: new Date(),
          category: "Programming"
        },
        {
          userId,
          skillName: "Machine Learning",
          currentLevel: 4,
          targetLevel: 8,
          lastAssessed: new Date(),
          category: "Artificial Intelligence"
        },
        {
          userId,
          skillName: "Cloud Computing",
          currentLevel: 3,
          targetLevel: 7,
          lastAssessed: new Date(),
          category: "Cloud Technology"
        },
        {
          userId,
          skillName: "Cybersecurity",
          currentLevel: 5,
          targetLevel: 8,
          lastAssessed: new Date(),
          category: "Security"
        }
      ];

      // Insert data
      for (const course of sampleCourses) {
        await storage.createCourse(course);
      }

      for (const path of sampleLearningPaths) {
        await storage.createLearningPath(path);
      }

      // Create additional sample learning paths
      const additionalLearningPaths = [
        {
          userId,
          title: "Full-Stack Web Developer",
          description: "Complete learning path from frontend to backend development with modern frameworks",
          difficulty: "intermediate",
          estimatedWeeks: 16,
          targetSkills: ["HTML", "CSS", "JavaScript", "React", "Node.js", "Database", "API Development"]
        },
        {
          userId,
          title: "Data Science Specialist",
          description: "Comprehensive path covering statistics, machine learning, and data visualization",
          difficulty: "advanced",
          estimatedWeeks: 20,
          targetSkills: ["Python", "Statistics", "Machine Learning", "Data Visualization", "SQL", "Deep Learning"]
        },
        {
          userId,
          title: "Cloud Computing Expert",
          description: "Master cloud platforms, DevOps, and modern infrastructure management",
          difficulty: "intermediate",
          estimatedWeeks: 14,
          targetSkills: ["AWS", "Docker", "Kubernetes", "CI/CD", "Infrastructure as Code", "Monitoring"]
        }
      ];

      for (const learningPath of additionalLearningPaths) {
        await storage.createLearningPath(learningPath);
      }

      for (const assessment of sampleAssessments) {
        await storage.createSkillAssessment(assessment);
      }

      // Initialize user profile with starting XP and level
      await storage.createOrUpdateUserProfile({
        userId,
        totalXP: 150,
        level: 2,
        streakDays: 3,
        lastActivityDate: new Date(),
      });

      // Award initial achievements
      await storage.createAchievement({
        userId,
        badgeType: 'first_course',
        title: 'Getting Started',
        description: 'Enrolled in your first course',
        iconName: 'BookOpen',
        xpAwarded: 50,
      });

      await storage.createAchievement({
        userId,
        badgeType: 'early_adopter',
        title: 'Early Adopter',
        description: 'One of the first to explore the platform',
        iconName: 'Star',
        xpAwarded: 100,
      });

      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_started',
        description: 'Started Python for Beginners course',
        metadata: { courseTitle: 'Python for Beginners' }
      });

      await storage.createActivity({
        userId,
        type: 'skill_assessment',
        description: 'Completed Python Programming skill assessment',
        metadata: { skillName: 'Python Programming', level: 8 }
      });

      await storage.createActivity({
        userId,
        type: 'learning_path_enrolled',
        description: 'Enrolled in Software Developer Career Path',
        metadata: { pathTitle: 'Software Developer Career Path' }
      });

      res.json({ message: "Sample data initialized successfully" });
    } catch (error) {
      console.error("Error initializing sample data:", error);
      res.status(500).json({ message: "Failed to initialize sample data" });
    }
  });

  // Gamification endpoints
  app.get('/api/profile', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const profile = await storage.getUserProfile(userId);
      
      if (!profile) {
        // Create default profile
        const newProfile = await storage.createOrUpdateUserProfile({
          userId,
          totalXP: 0,
          level: 1,
          streakDays: 0,
        });
        return res.json(newProfile);
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  app.get('/api/achievements', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.post('/api/achievements/check', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const newAchievements = await storage.checkAndAwardAchievements(userId);
      res.json(newAchievements);
    } catch (error) {
      console.error("Error checking achievements:", error);
      res.status(500).json({ message: "Failed to check achievements" });
    }
  });

  // Diagnostic quiz endpoints
  app.get('/api/diagnostic-quiz/questions/:subject', async (req, res) => {
    try {
      const { subject } = req.params;
      const questions = createSampleQuestions(subject);
      
      if (questions.length === 0) {
        return res.status(400).json({ message: "Invalid subject" });
      }
      
      // Remove correct answers from response for security
      const questionsWithoutAnswers = questions.map((q: any) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        skillArea: q.skillArea,
        difficulty: q.difficulty
      }));
      
      res.json(questionsWithoutAnswers);
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ message: "Failed to fetch quiz questions" });
    }
  });

  app.post('/api/diagnostic-quiz/submit', async (req, res) => {
    try {
      const { subject, answers } = req.body;
      const userId = 'demo-user-123'; // In demo mode, always use demo user
      
      if (!subject || !answers || !Array.isArray(answers)) {
        return res.status(400).json({ message: "Subject and answers are required" });
      }
      
      const questions = createSampleQuestions(subject);
      
      if (questions.length === 0) {
        return res.status(400).json({ message: "Invalid subject" });
      }
      
      const analysis = await analyzeQuizResults(subject, questions, answers);
      
      // Save quiz result to database
      const quizData = {
        userId,
        subject,
        totalQuestions: questions.length,
        correctAnswers: analysis.correctAnswers,
        overallScore: analysis.overallScore,
        skillLevels: analysis.skillLevels,
        weakAreas: analysis.weakAreas,
        strongAreas: analysis.strongAreas,
        aiRecommendations: {
          suggestedCourses: analysis.aiRecommendations.suggestedCourses || [],
          focusAreas: analysis.weakAreas,
          difficulty: analysis.aiRecommendations.difficulty.toLowerCase(),
          estimatedLearningPath: analysis.aiRecommendations.estimatedLearningPath,
        },
      };
      
      await storage.createDiagnosticQuiz(quizData);
      
      const result = {
        subject,
        totalQuestions: questions.length,
        ...analysis
      };
      
      res.json(result);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      res.status(500).json({ message: "Failed to submit quiz" });
    }
  });

  app.get('/api/diagnostic-quiz/status', async (req, res) => {
    try {
      const userId = 'demo-user-123'; // In demo mode, always use demo user
      const hasQuiz = await storage.hasDiagnosticQuiz(userId);
      const quiz = await storage.getDiagnosticQuiz(userId);
      
      res.json({ 
        hasCompletedQuiz: hasQuiz,
        quiz: quiz || null
      });
    } catch (error) {
      console.error("Error checking quiz status:", error);
      res.status(500).json({ message: "Failed to check quiz status" });
    }
  });

  app.get('/api/diagnostic-quiz/focus-areas', async (req, res) => {
    try {
      const userId = 'demo-user-123'; // In demo mode, always use demo user
      const quiz = await storage.getDiagnosticQuiz(userId);
      
      if (!quiz) {
        return res.json({ 
          hasFocusAreas: false,
          focusAreas: [],
          recommendations: null
        });
      }
      
      res.json({
        hasFocusAreas: true,
        focusAreas: quiz.weakAreas || [],
        strongAreas: quiz.strongAreas || [],
        subject: quiz.subject,
        overallScore: quiz.overallScore,
        recommendations: quiz.aiRecommendations || null,
        completedAt: quiz.completedAt
      });
    } catch (error) {
      console.error("Error fetching focus areas:", error);
      res.status(500).json({ message: "Failed to fetch focus areas" });
    }
  });

  // Study groups endpoints
  app.get('/api/study-groups', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const studyGroups = await storage.getStudyGroups(userId);
      res.json(studyGroups);
    } catch (error) {
      console.error("Error fetching study groups:", error);
      res.status(500).json({ message: "Failed to fetch study groups" });
    }
  });

  app.post('/api/study-groups', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const studyGroupData = insertStudyGroupSchema.parse({
        ...req.body,
        userId,
      });
      
      const studyGroup = await storage.createStudyGroup(studyGroupData);
      
      // Award XP for study group creation
      await storage.updateUserXP(userId, 15);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'study_group_created',
        description: `Created study group: ${studyGroup.name}`,
        metadata: { groupId: studyGroup.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(studyGroup);
    } catch (error) {
      console.error("Error creating study group:", error);
      res.status(500).json({ message: "Failed to create study group" });
    }
  });

  // Diagnostic quiz endpoints
  app.get('/api/diagnostic/questions', async (req: any, res) => {
    try {
      const { subject } = req.query;
      console.log("Fetching questions for subject:", subject);
      
      // Always return sample questions for now since storage might be empty
      const sampleQuestions = createSampleQuestions(subject);
      console.log("Sample questions created:", sampleQuestions.length);
      res.json(sampleQuestions);
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ message: "Failed to fetch quiz questions" });
    }
  });

  app.post('/api/diagnostic/submit', async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { subject, answers } = req.body;
      
      // Get questions to validate answers
      const questions = await storage.getQuizQuestions(subject, 20);
      
      // Calculate quiz results
      const results = await analyzeQuizResults(subject, questions, answers);
      
      // Save diagnostic quiz result
      const diagnosticQuiz = await storage.createDiagnosticQuiz({
        userId,
        subject,
        totalQuestions: questions.length,
        correctAnswers: results.correctAnswers,
        skillLevels: results.skillLevels,
        weakAreas: results.weakAreas,
        strongAreas: results.strongAreas,
        overallScore: results.overallScore,
        aiRecommendations: results.aiRecommendations,
      });
      
      // Update learner profile
      await storage.createOrUpdateLearnerProfile({
        userId,
        currentLevel: results.aiRecommendations.difficulty.toLowerCase(),
        skillMap: results.skillLevels,
        lastDiagnosticDate: new Date(),
      });
      
      // Award XP for completing diagnostic
      await storage.updateUserXP(userId, 50);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'diagnostic_completed',
        description: `Completed ${subject} diagnostic assessment with ${results.overallScore}% score`,
        metadata: { subject, score: results.overallScore },
      });
      
      // Check for achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(results);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      res.status(500).json({ message: "Failed to submit quiz" });
    }
  });

  app.get('/api/diagnostic/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quizzes = await storage.getDiagnosticQuizzes(userId);
      res.json(quizzes);
    } catch (error) {
      console.error("Error fetching diagnostic history:", error);
      res.status(500).json({ message: "Failed to fetch diagnostic history" });
    }
  });

  // Study buddy endpoints
  app.get('/api/study-buddy/chats', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const chats = await storage.getStudyBuddyChats(userId, 20);
      res.json(chats.reverse());
    } catch (error) {
      console.error("Error fetching study buddy chats:", error);
      res.status(500).json({ message: "Failed to fetch study buddy chats" });
    }
  });

  app.post('/api/study-buddy/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, chatType = 'general' } = req.body;
      
      // Generate AI response for study buddy
      let aiResponse = "Thanks for reaching out! I'm here to help with your learning journey.";
      
      try {
        const userCourses = await storage.getCourses(userId);
        const userPaths = await storage.getLearningPaths(userId);
        const userAssessments = await storage.getSkillAssessments(userId);
        const stats = await storage.getDashboardStats(userId);
        
        aiResponse = await analyzeDataWithAI(
          `You are a friendly AI study buddy. User message: "${message}". Provide helpful learning advice in under 150 words.`,
          {
            courses: userCourses,
            learningPaths: userPaths,
            skillAssessments: userAssessments,
            stats: stats
          }
        );
      } catch (error) {
        console.error("AI response generation failed, using fallback:", error);
        // Provide contextual fallback responses
        if (message.toLowerCase().includes('motivat')) {
          aiResponse = "You're doing great! Remember that consistent daily learning, even for just 15-20 minutes, builds lasting knowledge. Set small, achievable goals and celebrate your progress along the way.";
        } else if (message.toLowerCase().includes('study') || message.toLowerCase().includes('learn')) {
          aiResponse = "Here are some effective study strategies: break complex topics into smaller chunks, use active recall by testing yourself, and try the Pomodoro technique (25min focused study + 5min break). What specific topic are you working on?";
        } else if (message.toLowerCase().includes('help')) {
          aiResponse = "I'm here to support your learning! I can help with study strategies, motivation, time management, and learning techniques. What would you like to focus on today?";
        } else {
          aiResponse = "That's a great question! Effective learning comes from consistency and the right strategies. Try setting specific learning goals, using spaced repetition, and connecting new concepts to what you already know.";
        }
      }
      
      const chat = await storage.createStudyBuddyChat({
        userId,
        message,
        response: aiResponse,
        chatType,
        metadata: { timestamp: new Date().toISOString() }
      });
      
      // Award XP for study buddy interaction
      await storage.updateUserXP(userId, 5);
      await storage.updateUserStreak(userId);
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(chat);
    } catch (error) {
      console.error("Error creating study buddy chat:", error);
      res.status(500).json({ message: "Failed to create study buddy chat" });
    }
  });

  // Chat endpoints
  app.get('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getChatMessages(userId, 20);
      res.json(messages.reverse()); // Return in chronological order
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post('/api/chat/message', async (req: any, res) => {
    try {
      const userId = 'demo-user-123';
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }
      
      // Get user's courses and learning data for context
      const courses = await storage.getCourses(userId);
      const learningPaths = await storage.getLearningPaths(userId);
      const skillAssessments = await storage.getSkillAssessments(userId);
      const stats = await storage.getDashboardStats(userId);
      
      // Generate AI response
      const aiResponse = await analyzeDataWithAI(message, { courses, learningPaths, skillAssessments, stats });
      
      // Save chat message with response
      const chatMessage = await storage.createChatMessage({
        userId,
        message,
        response: aiResponse,
        messageType: 'query',
      });
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'ai_query',
        description: 'Asked AI assistant about data',
        metadata: { messageId: chatMessage.id },
      });
      
      res.json({ message: chatMessage, response: aiResponse });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Activities endpoint
  app.get('/api/activities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const activities = await storage.getActivities(userId, 10);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Export data endpoint
  app.post('/api/export', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { format = 'json', courseId } = req.body;
      
      let data;
      if (courseId) {
        // Verify ownership
        const course = await storage.getCourse(courseId);
        if (!course || course.userId !== userId) {
          return res.status(404).json({ message: "Course not found" });
        }
        data = { course };
      } else {
        // Export all user learning data
        const courses = await storage.getCourses(userId);
        const learningPaths = await storage.getLearningPaths(userId);
        const skillAssessments = await storage.getSkillAssessments(userId);
        data = { courses, learningPaths, skillAssessments };
      }
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'data_exported',
        description: `Exported learning data in ${format} format`,
        metadata: { format, courseId },
      });
      
      // Set appropriate headers for download
      res.setHeader('Content-Disposition', `attachment; filename="data-export-${Date.now()}.${format}"`);
      res.setHeader('Content-Type', 'application/json');
      res.json(data);
    } catch (error) {
      console.error("Error exporting data:", error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  // Course enrollment endpoints
  app.post('/api/course-enrollments', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      const { courseId, courseTitle, totalModules } = req.body;
      
      // For demo mode, find or create demo user
      if (userId === 'demo-user') {
        // Check if a demo user already exists by email
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        
        if (existingDemoUser) {
          // Use the existing demo user's ID
          userId = existingDemoUser.id;
        } else {
          // Create new demo user
          const [newUser] = await db.insert(users).values({
            id: 'demo-user',
            email: 'demo@adaptivelearn.com',
            firstName: 'Demo',
            lastName: 'User',
            profileImageUrl: '',
          }).returning();
          userId = newUser.id;
        }
      }
      
      // Check if already enrolled
      const existingEnrollment = await storage.getCourseEnrollment(userId, courseId);
      if (existingEnrollment) {
        return res.json(existingEnrollment);
      }
      
      // Create new enrollment
      const enrollment = await storage.createCourseEnrollment({
        userId,
        courseId,
        courseTitle,
        totalModules,
        completedModules: 0,
        progress: 0,
      });
      
      res.json(enrollment);
    } catch (error) {
      console.error("Error creating course enrollment:", error);
      res.status(500).json({ message: "Failed to enroll in course" });
    }
  });

  app.get('/api/course-enrollments', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      // For demo mode, find existing demo user
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) {
          userId = existingDemoUser.id;
        }
      }
      
      const enrollments = await storage.getCourseEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.get('/api/course-enrollments/:courseId', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      // For demo mode, find existing demo user
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) {
          userId = existingDemoUser.id;
        }
      }
      
      const courseId = parseInt(req.params.courseId);
      const enrollment = await storage.getCourseEnrollment(userId, courseId);
      
      if (!enrollment) {
        return res.json(null);
      }
      
      res.json(enrollment);
    } catch (error) {
      console.error("Error fetching enrollment:", error);
      res.status(500).json({ message: "Failed to fetch enrollment" });
    }
  });

  // Module completion endpoints
  app.post('/api/module-completions', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      const { courseId, moduleId, moduleTitle } = req.body;
      
      // For demo mode, find or create demo user
      if (userId === 'demo-user') {
        // Check if a demo user already exists by email
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        
        if (existingDemoUser) {
          // Use the existing demo user's ID
          userId = existingDemoUser.id;
        } else {
          // Create new demo user
          const [newUser] = await db.insert(users).values({
            id: 'demo-user',
            email: 'demo@adaptivelearn.com',
            firstName: 'Demo',
            lastName: 'User',
            profileImageUrl: '',
          }).returning();
          userId = newUser.id;
        }
      }
      
      // Check if already completed
      const existingCompletion = await storage.getModuleCompletion(userId, courseId, moduleId);
      if (existingCompletion) {
        return res.json(existingCompletion);
      }
      
      // Create completion record
      const completion = await storage.createModuleCompletion({
        userId,
        courseId,
        moduleId,
        moduleTitle,
      });
      
      // Update course enrollment progress
      await storage.updateCourseProgress(userId, courseId);
      
      res.json(completion);
    } catch (error) {
      console.error("Error creating module completion:", error);
      res.status(500).json({ message: "Failed to complete module" });
    }
  });

  app.get('/api/module-completions/:courseId', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      // For demo mode, find existing demo user
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) {
          userId = existingDemoUser.id;
        }
      }
      
      const courseId = parseInt(req.params.courseId);
      const completions = await storage.getModuleCompletions(userId, courseId);
      res.json(completions);
    } catch (error) {
      console.error("Error fetching module completions:", error);
      res.status(500).json({ message: "Failed to fetch module completions" });
    }
  });

  // Module performance endpoints (adaptive difficulty)
  app.post('/api/module-performance', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) userId = existingDemoUser.id;
      }
      
      // Calculate struggling indicator and recommended difficulty
      const avgTimePerModule = 900; // 15 minutes
      const timeSpent = req.body.timeSpent || req.body.timeSpentSeconds;
      const attempts = req.body.attempts || 1;
      const quizScore = req.body.quizScore;
      
      const strugglingIndicator = 
        attempts > 2 || 
        timeSpent > avgTimePerModule * 1.5 ||
        (quizScore !== undefined && quizScore < 60);
      
      let recommendedDifficulty = "same";
      if (strugglingIndicator) {
        recommendedDifficulty = "easier";
      } else if (quizScore !== undefined && quizScore >= 85 && attempts === 1) {
        recommendedDifficulty = "harder";
      }
      
      // Map camelCase to database column names
      const performance = await storage.createModulePerformance({
        userId,
        courseId: req.body.courseId,
        moduleId: req.body.moduleId,
        timeSpentSeconds: timeSpent,
        attempts,
        quizScore,
        strugglingIndicator,
        recommendedDifficulty,
      });
      
      res.json(performance);
    } catch (error) {
      console.error("Error saving module performance:", error);
      res.status(500).json({ message: "Failed to save performance data" });
    }
  });

  app.get('/api/module-performance/:courseId', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) userId = existingDemoUser.id;
      }
      
      const courseId = parseInt(req.params.courseId);
      const history = await storage.getModulePerformanceHistory(userId, courseId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching performance history:", error);
      res.status(500).json({ message: "Failed to fetch performance history" });
    }
  });

  app.get('/api/recommended-difficulty/:courseId', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) userId = existingDemoUser.id;
      }
      
      const courseId = parseInt(req.params.courseId);
      const recommendation = await storage.getRecommendedDifficulty(userId, courseId);
      res.json({ recommendation });
    } catch (error) {
      console.error("Error getting difficulty recommendation:", error);
      res.status(500).json({ message: "Failed to get recommendation" });
    }
  });

  // Course review endpoints
  app.post('/api/course-reviews', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) userId = existingDemoUser.id;
      }
      
      // Check if user already reviewed this course
      const existing = await storage.getUserCourseReview(userId, req.body.courseId);
      if (existing) {
        // Update existing review
        const updated = await storage.updateCourseReview(existing.id, req.body);
        return res.json(updated);
      }
      
      const review = await storage.createCourseReview({
        ...req.body,
        userId,
      });
      
      res.json(review);
    } catch (error) {
      console.error("Error creating course review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.get('/api/course-reviews/:courseId', async (req: any, res) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const reviews = await storage.getCourseReviews(courseId);
      const averageRating = await storage.getCourseAverageRating(courseId);
      
      res.json({ reviews, averageRating });
    } catch (error) {
      console.error("Error fetching course reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Platform feedback endpoints
  app.post('/api/platform-feedback', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) userId = existingDemoUser.id;
      }
      
      const feedback = await storage.createPlatformFeedback({
        ...req.body,
        userId,
      });
      
      res.json(feedback);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      res.status(500).json({ message: "Failed to submit feedback" });
    }
  });

  // Satisfaction survey endpoints
  app.post('/api/satisfaction-surveys', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) userId = existingDemoUser.id;
      }
      
      const survey = await storage.createSatisfactionSurvey({
        ...req.body,
        userId,
      });
      
      res.json(survey);
    } catch (error) {
      console.error("Error submitting survey:", error);
      res.status(500).json({ message: "Failed to submit survey" });
    }
  });

  app.get('/api/satisfaction-surveys', async (req: any, res) => {
    try {
      let userId = req.user?.claims?.sub || 'demo-user';
      
      if (userId === 'demo-user') {
        const [existingDemoUser] = await db.select().from(users).where(eq(users.email, 'demo@adaptivelearn.com'));
        if (existingDemoUser) userId = existingDemoUser.id;
      }
      
      const surveys = await storage.getUserSurveys(userId);
      res.json(surveys);
    } catch (error) {
      console.error("Error fetching surveys:", error);
      res.status(500).json({ message: "Failed to fetch surveys" });
    }
  });

  app.get('/api/platform-stats', async (req: any, res) => {
    try {
      // Get comprehensive platform statistics
      const [enrollmentsCount] = await db.select({ count: sql<number>`count(*)::int` }).from(courseEnrollments);
      const [reviewsCount] = await db.select({ count: sql<number>`count(*)::int` }).from(courseReviews);
      const [feedbackCount] = await db.select({ count: sql<number>`count(*)::int` }).from(platformFeedback);
      
      // Calculate average rating from reviews
      const reviews = await db.select().from(courseReviews);
      const averageRating = reviews.length > 0 
        ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
        : 0;
      
      // Calculate average NPS from surveys
      const surveys = await db.select().from(satisfactionSurveys);
      const averageNPS = surveys.length > 0
        ? Math.round((surveys.reduce((sum, s) => sum + (s.recommendationLikelihood || 0), 0) / surveys.length) * 10) / 10
        : 0;
      
      const avgSatisfaction = await storage.getAverageSatisfaction();
      
      res.json({ 
        totalEnrollments: enrollmentsCount.count || 0,
        totalReviews: reviewsCount.count || 0,
        averageRating,
        totalFeedback: feedbackCount.count || 0,
        averageNPS,
        averageSatisfaction: avgSatisfaction,
        status: 'healthy'
      });
    } catch (error) {
      console.error("Error fetching platform stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Email/Password Authentication Endpoints
  const registerSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const validationResult = registerSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: validationResult.error.errors 
        });
      }

      const { email, password, firstName, lastName } = validationResult.data;

      // Check if user already exists
      const [existingUser] = await db.select().from(users).where(eq(users.email, email));
      if (existingUser) {
        return res.status(409).json({ message: "Email already registered" });
      }

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user
      const userId = `user_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      const [newUser] = await db.insert(users).values({
        id: userId,
        email,
        password: hashedPassword,
        firstName: firstName || null,
        lastName: lastName || null,
        role: 'user',
      }).returning();

      // Set session
      (req as any).session.userId = newUser.id;
      (req as any).session.user = {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
      };

      res.json({
        success: true,
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
        }
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  const signInSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(1, "Password is required"),
  });

  app.post('/api/auth/signin', async (req, res) => {
    try {
      const validationResult = signInSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: validationResult.error.errors 
        });
      }

      const { email, password } = validationResult.data;

      // Find user by email
      const [user] = await db.select().from(users).where(eq(users.email, email));
      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Set session
      (req as any).session.userId = user.id;
      (req as any).session.user = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        }
      });
    } catch (error) {
      console.error("Sign-in error:", error);
      res.status(500).json({ message: "Sign-in failed" });
    }
  });

  app.post('/api/auth/signout', async (req, res) => {
    try {
      (req as any).session.destroy((err: any) => {
        if (err) {
          return res.status(500).json({ message: "Sign-out failed" });
        }
        res.json({ success: true, message: "Signed out successfully" });
      });
    } catch (error) {
      console.error("Sign-out error:", error);
      res.status(500).json({ message: "Sign-out failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
