const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev'

async function seedCourses() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    // Define Course schema
    const courseSchema = new mongoose.Schema({
      videoId: { type: String, required: true, unique: true },
      title: { type: String, required: true },
      description: { type: String, required: true },
      thumbnail: { type: String, required: true },
      platform: { type: String, required: true },
      url: { type: String, required: true },
      instructor: { type: String, required: true },
      channel: String,
      price: { type: String, default: 'Free' },
      level: { type: String, default: 'All Levels' },
      duration: { type: String, default: 'Full Course' },
      rating: { type: Number, default: null },
      keywords: [{ type: String, lowercase: true }],
      category: { type: String, required: true },
      isActive: { type: Boolean, default: true }
    }, { timestamps: true })

    // Create indexes
    courseSchema.index({ title: 'text', description: 'text', keywords: 'text' })
    courseSchema.index({ platform: 1 })
    courseSchema.index({ category: 1 })

    const Course = mongoose.model('Course', courseSchema)

    // Curated courses data
    const courses = [
      // JavaScript/React
      {
        videoId: 'PkZNo7MFNFg',
        title: 'Learn JavaScript - Full Course for Beginners',
        description: 'This complete 134-part JavaScript tutorial for beginners will teach you everything you need to know to get started with the JavaScript programming language.',
        thumbnail: 'https://i.ytimg.com/vi/PkZNo7MFNFg/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=PkZNo7MFNFg',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '7h 30m',
        keywords: ['javascript', 'js', 'web', 'programming', 'frontend'],
        category: 'Programming'
      },
      {
        videoId: 'bMknfKXIFA8',
        title: 'React Course - Beginner\'s Tutorial for React JavaScript Library',
        description: 'Learn React in this full course for beginners. React is a popular JavaScript library for building user interfaces.',
        thumbnail: 'https://i.ytimg.com/vi/bMknfKXIFA8/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '11h',
        keywords: ['react', 'javascript', 'frontend', 'web', 'ui'],
        category: 'Web Development'
      },
      {
        videoId: 'RGOj5yH7evk',
        title: 'Git and GitHub for Beginners - Crash Course',
        description: 'Learn about Git and GitHub in this tutorial. These are important tools for all developers to understand.',
        thumbnail: 'https://i.ytimg.com/vi/RGOj5yH7evk/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=RGOj5yH7evk',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '1h 9m',
        keywords: ['git', 'github', 'version', 'control', 'devops'],
        category: 'DevOps'
      },

      // Python
      {
        videoId: 'rfscVS0vtbw',
        title: 'Learn Python - Full Course for Beginners',
        description: 'This course will give you a full introduction into all of the core concepts in python.',
        thumbnail: 'https://i.ytimg.com/vi/rfscVS0vtbw/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '4h 26m',
        keywords: ['python', 'programming', 'beginner'],
        category: 'Programming'
      },
      {
        videoId: '_uQrJ0TkZlc',
        title: 'Python Tutorial - Python Full Course for Beginners',
        description: 'Python tutorial for beginners - Learn Python for machine learning, web development, and more.',
        thumbnail: 'https://i.ytimg.com/vi/_uQrJ0TkZlc/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
        instructor: 'Programming with Mosh',
        channel: 'Programming with Mosh',
        level: 'Beginner',
        duration: '6h 14m',
        keywords: ['python', 'programming', 'tutorial'],
        category: 'Programming'
      },

      // Web Development
      {
        videoId: 'mU6anCu5Y',
        title: 'HTML Full Course - Build a Website Tutorial',
        description: 'Learn HTML in this complete course for beginners. HTML is the foundation of all web pages.',
        thumbnail: 'https://i.ytimg.com/vi/mU6anCu5Y/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=mU6anCu5Y',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '2h',
        keywords: ['html', 'web', 'frontend', 'markup'],
        category: 'Web Development'
      },
      {
        videoId: 'OXGznpKZ_sA',
        title: 'CSS Tutorial - Zero to Hero (Complete Course)',
        description: 'Learn CSS in this complete course. CSS is used to style HTML elements.',
        thumbnail: 'https://i.ytimg.com/vi/OXGznpKZ_sA/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=OXGznpKZ_sA',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '11h',
        keywords: ['css', 'web', 'design', 'styling', 'frontend'],
        category: 'Web Development'
      },
      {
        videoId: 'Oe421EPjeBE',
        title: 'Node.js and Express.js - Full Course',
        description: 'Learn Node.js and Express.js in this complete course. Node.js is a JavaScript runtime built on Chrome\'s V8 JavaScript engine.',
        thumbnail: 'https://i.ytimg.com/vi/Oe421EPjeBE/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Intermediate',
        duration: '8h',
        keywords: ['node', 'nodejs', 'backend', 'express', 'javascript'],
        category: 'Web Development'
      },

      // Data Science & ML
      {
        videoId: 'LHBE6Q9XlzI',
        title: 'Python for Data Science - Full Course for Beginners',
        description: 'Learn Python for data science in this full course. This course covers pandas, numpy, matplotlib, and more.',
        thumbnail: 'https://i.ytimg.com/vi/LHBE6Q9XlzI/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=LHBE6Q9XlzI',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Intermediate',
        duration: '12h',
        keywords: ['python', 'data', 'science', 'pandas', 'numpy', 'analysis'],
        category: 'Data Science'
      },
      {
        videoId: 'ua-CiDNNj30',
        title: 'Machine Learning Course - Full Tutorial for Beginners',
        description: 'Learn machine learning in this complete course. Machine learning is a subset of artificial intelligence.',
        thumbnail: 'https://i.ytimg.com/vi/ua-CiDNNj30/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=ua-CiDNNj30',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Intermediate',
        duration: '10h',
        keywords: ['machine', 'learning', 'ml', 'ai', 'artificial', 'intelligence'],
        category: 'Machine Learning'
      },

      // Mobile Development
      {
        videoId: 'VFGuhNR7Zzg',
        title: 'Flutter Course - Full Tutorial for Beginners (Build iOS and Android Apps)',
        description: 'Learn Flutter in this complete course for beginners. Flutter is Google\'s UI toolkit for building beautiful apps.',
        thumbnail: 'https://i.ytimg.com/vi/VFGuhNR7Zzg/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=VFGuhNR7Zzg',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '37h',
        keywords: ['flutter', 'mobile', 'dart', 'ios', 'android'],
        category: 'Mobile Development'
      },
      {
        videoId: 'fis26HvvDII',
        title: 'React Native Tutorial for Beginners - Build a React Native App',
        description: 'Learn React Native in this crash course for beginners. React Native is a framework for building native apps.',
        thumbnail: 'https://i.ytimg.com/vi/fis26HvvDII/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=fis26HvvDII',
        instructor: 'Programming with Mosh',
        channel: 'Programming with Mosh',
        level: 'Intermediate',
        duration: '2h',
        keywords: ['react', 'native', 'mobile', 'javascript', 'ios', 'android'],
        category: 'Mobile Development'
      },

      // Databases
      {
        videoId: 'HXV3zeQKqGY',
        title: 'SQL Tutorial - Full Database Course for Beginners',
        description: 'In this course, we\'ll be looking at database management basics and SQL using MySQL.',
        thumbnail: 'https://i.ytimg.com/vi/HXV3zeQKqGY/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Beginner',
        duration: '4h',
        keywords: ['sql', 'database', 'mysql', 'query'],
        category: 'Database'
      },
      {
        videoId: '-bt_y4Loofg',
        title: 'MongoDB Crash Course',
        description: 'Learn MongoDB in this crash course for beginners. MongoDB is a NoSQL database.',
        thumbnail: 'https://i.ytimg.com/vi/-bt_y4Loofg/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=-bt_y4Loofg',
        instructor: 'Traversy Media',
        channel: 'Traversy Media',
        level: 'Beginner',
        duration: '30m',
        keywords: ['mongodb', 'database', 'nosql', 'node'],
        category: 'Database'
      },

      // DevOps
      {
        videoId: 'fqMOX6JJhGo',
        title: 'Docker Tutorial for Beginners - A Full DevOps Course',
        description: 'Learn Docker in this complete course for beginners. Docker is a platform for developing, shipping, and running applications.',
        thumbnail: 'https://i.ytimg.com/vi/fqMOX6JJhGo/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=fqMOX6JJhGo',
        instructor: 'freeCodeCamp.org',
        channel: 'freeCodeCamp.org',
        level: 'Intermediate',
        duration: '3h 10m',
        keywords: ['docker', 'devops', 'container', 'deployment'],
        category: 'DevOps'
      },

      // TypeScript
      {
        videoId: 'BwuLxPH8IDs',
        title: 'TypeScript Course for Beginners - Learn TypeScript from Scratch',
        description: 'Learn TypeScript in this full course for beginners. TypeScript is a typed superset of JavaScript.',
        thumbnail: 'https://i.ytimg.com/vi/BwuLxPH8IDs/mqdefault.jpg',
        platform: 'YouTube',
        url: 'https://www.youtube.com/watch?v=BwuLxPH8IDs',
        instructor: 'Academind',
        channel: 'Academind',
        level: 'Beginner',
        duration: '3h',
        keywords: ['typescript', 'javascript', 'programming', 'types'],
        category: 'Programming'
      }
    ]

    // Clear existing courses
    await Course.deleteMany({})
    console.log('Cleared existing courses')

    // Insert courses
    const result = await Course.insertMany(courses)
    console.log(`✅ Successfully inserted ${result.length} courses`)

    console.log('\n=== Course Categories ===')
    const categories = await Course.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
    categories.forEach(cat => {
      console.log(`${cat._id}: ${cat.count} courses`)
    })

    process.exit(0)
  } catch (error) {
    console.error('Error seeding courses:', error)
    process.exit(1)
  }
}

seedCourses()
