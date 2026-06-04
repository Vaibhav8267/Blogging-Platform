const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const Like = require('../models/Like');

const connectDB = require('../config/db');

const seedData = async () => {
  try {
    await connectDB();
    
    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Blog.deleteMany({}),
      Comment.deleteMany({}),
      Like.deleteMany({}),
    ]);

    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      {
        name: 'Aria Chen',
        email: 'aria@example.com',
        password: 'password123',
        bio: 'Full-stack developer passionate about building intuitive web experiences and writing about modern JavaScript.',
      },
      {
        name: 'Marcus Webb',
        email: 'marcus@example.com',
        password: 'password123',
        bio: 'Travel photographer and food enthusiast. I write about hidden gems around the world.',
      },
      {
        name: 'Lina Okafor',
        email: 'lina@example.com',
        password: 'password123',
        bio: 'Data scientist and educator. Making AI and machine learning accessible to everyone.',
      },
    ]);

    console.log('Created users');

    // Create blogs
    const blogs = await Blog.create([
      {
        title: 'Building Scalable APIs with Node.js and Express',
        content: `When building modern web applications, having a robust and scalable API is essential. Node.js combined with Express provides a powerful foundation for building RESTful APIs that can handle thousands of concurrent requests.\n\nIn this article, we will explore best practices for structuring your Express applications, implementing middleware patterns, and handling errors gracefully. We will also discuss how to optimize your API for performance and security.\n\nFirst, let us talk about project structure. A well-organized codebase is the foundation of any scalable application. I recommend separating your code into controllers, models, routes, and middleware directories. This separation of concerns makes your code easier to maintain and test.\n\nMiddleware is one of Express's most powerful features. You can use middleware for authentication, logging, error handling, and request validation. Always remember to call next() in your middleware to pass control to the next function in the chain.\n\nError handling is crucial in production applications. Create a centralized error handler that catches all errors and returns consistent error responses. Use try-catch blocks in your async route handlers, or better yet, create a wrapper function that automatically catches async errors.\n\nPerformance optimization starts with understanding your bottlenecks. Use tools like clinic.js to profile your Node.js applications. Implement caching strategies with Redis, use connection pooling for databases, and consider implementing rate limiting to protect your API from abuse.\n\nSecurity should never be an afterthought. Always validate and sanitize user input, use helmet.js for security headers, implement CORS properly, and never expose sensitive information in error messages.`,
        excerpt: 'Learn the best practices for building production-ready RESTful APIs with Node.js and Express, including middleware patterns and error handling.',
        category: 'Technology',
        tags: ['nodejs', 'express', 'api', 'backend', 'javascript'],
        status: 'published',
        author: users[0]._id,
        coverImage: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800',
      },
      {
        title: 'A Weekend in Kyoto: Temples, Gardens, and Matcha',
        content: `Kyoto is a city that exists between worlds — ancient and modern, serene and bustling, spiritual and commercial. After spending a long weekend exploring its winding streets and hidden temples, I can confidently say it is one of the most enchanting places I have ever visited.\n\nDay one began at Fushimi Inari Shrine, famous for its thousands of vermillion torii gates that wind up the mountainside. Arriving at sunrise meant having the lower gates almost entirely to myself — a rare luxury in one of Japan's most visited attractions. The hike to the summit takes about two hours, and the views of Kyoto from the top are breathtaking.\n\nAfter descending, I made my way to the Higashiyama district, where traditional wooden machiya houses line the narrow streets. This is where you will find some of Kyoto's best matcha experiences. I stopped at a small tea house where the owner prepared matcha using a traditional bamboo whisk, explaining each step of the ceremony with quiet reverence.\n\nDay two was dedicated to the gardens. Kyoto's Zen gardens are masterpieces of contemplative design. The rock garden at Ryoan-ji temple is perhaps the most famous — fifteen stones arranged on white gravel in a pattern that ensures you can never see all fifteen from any single vantage point. It is meant to represent the incompleteness of human perspective.\n\nThe bamboo grove in Arashiyama is another must-visit. Walking through towering bamboo stalks that creak and sway in the wind creates an almost otherworldly atmosphere. Nearby, the Iwatayama Monkey Park offers both playful macaque encounters and panoramic views of the city.\n\nIf you only have a weekend in Kyoto, prioritize the quieter, less tourist-heavy spots. The city reveals its true character in the spaces between the famous attractions.`,
        excerpt: 'Discovering the magic of Kyoto through its ancient temples, meditative gardens, and the art of traditional matcha.',
        category: 'Travel',
        tags: ['japan', 'kyoto', 'travel', 'photography', 'culture'],
        status: 'published',
        author: users[1]._id,
        coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
      },
      {
        title: 'Demystifying Neural Networks: A Visual Guide',
        content: `Neural networks can seem intimidating at first, but the core concepts are surprisingly intuitive once you strip away the jargon. In this guide, I will walk you through the fundamental building blocks of neural networks using simple analogies and visual examples.\n\nAt its heart, a neural network is a function that takes inputs and produces outputs. Think of it like a factory assembly line where raw materials (inputs) go through several processing stations (layers) before emerging as a finished product (output).\n\nEach "station" in our factory contains workers (neurons) who each perform a simple task: they take numbers in, multiply them by weights, add them up, and pass the result through an activation function. The activation function decides whether the neuron should "fire" — essentially, whether the information is important enough to pass along.\n\nThe magic happens during training. When the network makes a prediction and gets it wrong, it uses a process called backpropagation to adjust the weights. Imagine each worker getting feedback on how to do their job better — gradually, the entire assembly line becomes more efficient.\n\nLet us look at a concrete example. Suppose we want to classify images of cats and dogs. The first layer might learn to detect simple edges and textures. The middle layers combine these into more complex features — ears, noses, whiskers. The final layers use these features to make the classification decision.\n\nConvolutional Neural Networks (CNNs) are specially designed for image data. They use filters that slide across the image, detecting patterns regardless of where they appear. This is why a CNN can recognize a cat whether it is in the corner or center of an image.\n\nRecurrent Neural Networks (RNNs) are designed for sequential data like text or time series. They have a form of memory that allows them to consider previous inputs when processing the current one. Transformers, which power models like ChatGPT, are an evolution of this concept.\n\nThe field is moving incredibly fast. Understanding these fundamentals will give you the foundation to keep up with the latest developments.`,
        excerpt: 'A beginner-friendly guide to understanding how neural networks work, explained through visual analogies and practical examples.',
        category: 'Science',
        tags: ['ai', 'machine-learning', 'neural-networks', 'deep-learning', 'education'],
        status: 'published',
        author: users[2]._id,
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
      },
      {
        title: 'The Art of Sourdough: From Starter to Loaf',
        content: `There is something deeply satisfying about pulling a perfectly baked sourdough loaf from the oven. The crackling crust, the open crumb, the complex tangy flavor — it is bread at its most elemental, made from just flour, water, and salt, brought to life by wild yeast.\n\nCreating a sourdough starter is your first step. Mix equal parts flour and water in a jar, and feed it daily. Within a week or two, you will have a bubbling, active culture teeming with wild yeast and beneficial bacteria. Your starter is ready when it doubles in size within four to six hours of feeding.\n\nThe mixing process is where understanding gluten development becomes important. Unlike commercial bread that relies on intensive kneading, sourdough benefits from a gentler approach. I use a series of stretch-and-folds during the bulk fermentation, which develops gluten structure while preserving the delicate gas bubbles.\n\nBulk fermentation is where flavor develops. A longer, cooler fermentation produces more complex flavors. I typically do a four-hour bulk ferment at room temperature followed by an overnight cold retard in the refrigerator. This also makes the dough easier to shape.\n\nShaping is both an art and a science. A good pre-shape followed by a final shape creates the surface tension needed for an impressive oven spring. Do not be discouraged if your first few loaves are flat — shaping improves dramatically with practice.\n\nBaking in a Dutch oven is the home baker's secret weapon. The enclosed environment traps steam, creating the crispy, blistered crust that defines artisan bread. Preheat your Dutch oven to 500 degrees Fahrenheit, score your loaf, and bake covered for twenty minutes, then uncovered until deeply golden.\n\nRemember, every environment is different. Temperature, humidity, and even your flour will affect the process. Keep notes, be patient, and enjoy the journey.`,
        excerpt: 'A comprehensive guide to making artisan sourdough bread at home, from creating your starter to achieving the perfect crust.',
        category: 'Food',
        tags: ['sourdough', 'baking', 'bread', 'cooking', 'fermentation'],
        status: 'published',
        author: users[1]._id,
        coverImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800',
      },
      {
        title: 'React Performance Optimization: Beyond the Basics',
        content: `If you have been working with React for a while, you know that performance issues can creep in as your application grows. While React is fast by default, there are patterns and techniques that can make a significant difference in user experience.\n\nLet us start with the most impactful optimization: avoiding unnecessary re-renders. React re-renders a component whenever its state or props change, and by default, all child components re-render too. Use React.memo for components that render the same output given the same props. But be careful — memo has its own cost, so only use it where re-renders are actually expensive.\n\nThe useMemo and useCallback hooks are powerful tools, but they are often misused. useMemo is for expensive calculations that you want to cache between renders. useCallback is for functions that are passed as props to memoized child components. If you are wrapping every value in useMemo, you are likely adding complexity without benefit.\n\nCode splitting with React.lazy and Suspense can dramatically reduce your initial bundle size. Split your routes at a minimum, and consider splitting heavy components that are not immediately visible — modals, tabs that are not active, or below-the-fold content.\n\nVirtualization is essential for long lists. Libraries like react-window and react-virtualized only render the items currently visible in the viewport. This can turn a sluggish list of thousands of items into a buttery-smooth scrolling experience.\n\nState management architecture matters too. Keep state as close to where it is used as possible. Not everything needs to be in global state. When you do need global state, consider using separate stores for different domains to minimize the blast radius of updates.\n\nProfiling is your best friend. Use React DevTools Profiler to identify which components are re-rendering and why. The flame chart view makes it easy to spot performance bottlenecks. Always profile in production mode — development mode has additional checks that skew the results.\n\nFinally, do not optimize prematurely. Measure first, optimize second. The user experience should drive your optimization priorities, not theoretical concerns about render counts.`,
        excerpt: 'Advanced techniques for optimizing React application performance, from memoization strategies to code splitting and virtualization.',
        category: 'Technology',
        tags: ['react', 'performance', 'javascript', 'frontend', 'optimization'],
        status: 'published',
        author: users[0]._id,
        coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
      },
      {
        title: 'Understanding Data Pipelines: From Raw to Refined',
        content: `Data is only as valuable as the systems that process it. In this article, we explore the architecture of modern data pipelines and how to build them for reliability and scale.\n\nA data pipeline is essentially a series of processing steps that move data from source systems to destination systems, transforming it along the way. Think of it as plumbing for your data — when it works well, nobody notices. When it breaks, everything downstream is affected.\n\nThe ETL pattern — Extract, Transform, Load — has been the traditional approach. You extract data from sources, transform it into the desired format, and load it into a data warehouse. But modern architectures often prefer ELT, where raw data is loaded first and transformed in the warehouse. This preserves the raw data and leverages the processing power of modern data warehouses.\n\nData quality is paramount. Implement validation checks at every stage. Check for null values, data type mismatches, unexpected duplicates, and business logic violations. Catching issues early prevents corrupted data from propagating through your entire system.\n\nMonitoring and alerting are essential. Track metrics like processing time, row counts, error rates, and data freshness. Set up alerts for anomalies — a sudden drop in row counts might indicate a source system failure, while increasing processing times might signal scaling issues.\n\nIdempotency is a crucial design principle. Your pipeline should produce the same results whether it runs once or multiple times with the same input. This makes error recovery straightforward — if something fails, you can safely rerun the entire pipeline without worrying about duplicate data.`,
        excerpt: 'A practical introduction to building reliable data pipelines, covering ETL patterns, data quality, and monitoring strategies.',
        category: 'Technology',
        tags: ['data-engineering', 'etl', 'pipelines', 'data-science'],
        status: 'published',
        author: users[2]._id,
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
      },
      {
        title: 'Morning Routines of Successful Entrepreneurs',
        content: `What you do in the first hour of your day sets the tone for everything that follows. After interviewing dozens of successful entrepreneurs, patterns emerge that anyone can adopt.\n\nMost successful entrepreneurs wake early, but the specific time matters less than consistency. What matters is having protected time before the demands of the day begin. This quiet window is where strategic thinking happens.\n\nExercise appears in nearly every routine I studied. It does not have to be intense — a twenty-minute walk or simple yoga session provides the same mental clarity benefits as a grueling gym session. The key is movement that gets your blood flowing and clears your mind.\n\nJournaling is another common practice. Some use morning pages — three pages of stream-of-consciousness writing. Others prefer structured journals with gratitude lists and goal setting. The format matters less than the habit of externalizing your thoughts.\n\nOne surprising finding: the most successful entrepreneurs I spoke with avoid checking email and social media first thing. They protect their morning creativity from the reactive mode that notifications trigger. As one founder put it, starting your day with email means starting your day with other people's priorities.\n\nThe best morning routine is one you can sustain. Start small — one new habit at a time — and build gradually. Consistency compounds.`,
        excerpt: 'Discover the morning habits that successful entrepreneurs swear by and how to build your own productive morning routine.',
        category: 'Lifestyle',
        tags: ['productivity', 'habits', 'entrepreneurship', 'morning-routine'],
        status: 'published',
        author: users[1]._id,
        coverImage: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800',
      },
      {
        title: 'Draft: Upcoming Workshop on MongoDB Optimization',
        content: `This is a draft blog post about our upcoming workshop covering MongoDB performance tuning, indexing strategies, and aggregation pipeline optimization. Workshop details and registration link coming soon. Need to finalize the date and add more content about the specific topics we will cover in each session.`,
        category: 'Education',
        tags: ['mongodb', 'workshop', 'database'],
        status: 'draft',
        author: users[0]._id,
      },
    ]);

    console.log('Created blogs');

    // Create comments
    const comments = await Comment.create([
      {
        content: 'This is exactly what I needed! The middleware pattern section was particularly helpful for my current project.',
        blog: blogs[0]._id,
        author: users[1]._id,
      },
      {
        content: 'Great article! Would love to see a follow-up on authentication patterns with JWT.',
        blog: blogs[0]._id,
        author: users[2]._id,
      },
      {
        content: 'Your photos are stunning! Kyoto has been on my bucket list for years. This article makes me want to book a flight immediately.',
        blog: blogs[1]._id,
        author: users[0]._id,
      },
      {
        content: 'The factory analogy really clicked for me. I have been trying to understand neural networks for months and this is the clearest explanation I have found.',
        blog: blogs[2]._id,
        author: users[0]._id,
      },
      {
        content: 'I started my sourdough journey after reading this. My starter is on day five and already showing signs of life!',
        blog: blogs[3]._id,
        author: users[2]._id,
      },
      {
        content: 'The section on React.memo is spot on. I see so many codebases where everything is wrapped in memo without understanding the tradeoffs.',
        blog: blogs[4]._id,
        author: users[2]._id,
      },
    ]);

    console.log('Created comments');

    // Create likes
    await Like.create([
      { blog: blogs[0]._id, user: users[1]._id },
      { blog: blogs[0]._id, user: users[2]._id },
      { blog: blogs[1]._id, user: users[0]._id },
      { blog: blogs[1]._id, user: users[2]._id },
      { blog: blogs[2]._id, user: users[0]._id },
      { blog: blogs[2]._id, user: users[1]._id },
      { blog: blogs[3]._id, user: users[0]._id },
      { blog: blogs[4]._id, user: users[1]._id },
      { blog: blogs[4]._id, user: users[2]._id },
      { blog: blogs[5]._id, user: users[0]._id },
      { blog: blogs[6]._id, user: users[0]._id },
      { blog: blogs[6]._id, user: users[2]._id },
    ]);

    console.log('Created likes');
    console.log('\n--- Seed Complete ---');
    console.log('Test accounts:');
    console.log('  aria@example.com / password123');
    console.log('  marcus@example.com / password123');
    console.log('  lina@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
