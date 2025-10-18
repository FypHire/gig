'use client'

import React, { useState } from 'react'
import { Newspaper, Briefcase, X, Calendar, ExternalLink, TrendingUp } from 'lucide-react'

interface NewsItem {
    id: string
    title: string
    summary: string
    content: string
    category: 'news' | 'job-opening'
    image?: string
    source: string
    date: Date
    readTime: string
    tags: string[]
    url?: string
}

// Mock news data
const mockNewsItems: NewsItem[] = [
    {
        id: 'news-1',
        title: 'AI Revolution: How Machine Learning is Transforming Tech Hiring',
        summary: 'Companies are increasingly using AI-powered tools to streamline their recruitment process, making it faster and more efficient.',
        content: `The tech industry is witnessing a significant transformation in how companies approach hiring. Artificial Intelligence and Machine Learning are no longer just buzzwords – they're actively reshaping recruitment strategies.

**Key Developments:**

1. **Automated Resume Screening**: AI systems can now analyze thousands of resumes in minutes, identifying the best candidates based on skills, experience, and cultural fit.

2. **Predictive Analytics**: Companies are using ML models to predict candidate success rates and retention, helping them make better hiring decisions.

3. **Bias Reduction**: Advanced algorithms are being designed to minimize unconscious bias in the hiring process, promoting diversity and inclusion.

4. **Virtual Interviews**: AI-powered video interview platforms can analyze candidate responses, body language, and communication skills in real-time.

**Impact on Job Seekers:**

For job seekers, this means optimizing resumes with relevant keywords, preparing for AI-driven assessments, and understanding how algorithms evaluate candidates. The future of hiring is here, and it's powered by AI.

**Industry Experts Say:**

"AI is not replacing human recruiters – it's augmenting their capabilities and allowing them to focus on what matters most: building relationships with candidates," says Sarah Chen, HR Tech Analyst at TechInsights.`,
        category: 'news',
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
        source: 'TechCrunch',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        readTime: '5 min read',
        tags: ['AI', 'Hiring', 'Technology', 'Future of Work'],
        url: 'https://techcrunch.com'
    },
    {
        id: 'news-2',
        title: 'Remote Work Trends: 2024 Survey Results',
        summary: 'Latest survey reveals 78% of tech professionals prefer hybrid work models, reshaping company policies worldwide.',
        content: `A comprehensive survey of over 10,000 tech professionals reveals significant shifts in work preferences and expectations for 2024.

**Survey Highlights:**

- **78%** prefer hybrid work models
- **65%** would consider leaving for better remote options
- **82%** report higher productivity when working remotely
- **91%** want flexible hours

**Company Responses:**

Leading tech companies are adapting their policies to attract and retain top talent. Many are offering:

- Flexible work arrangements
- Home office stipends
- Co-working space memberships
- Quarterly team meetups

**The Future of Work:**

Remote work is no longer a temporary solution – it's becoming the new standard. Companies that embrace flexibility are seeing higher employee satisfaction and retention rates.

**Expert Opinion:**

"The pandemic accelerated a trend that was already emerging. Companies that resist remote work will struggle to compete for talent," notes Dr. Michael Roberts, Workplace Innovation Researcher.`,
        category: 'news',
        source: 'Forbes',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        readTime: '4 min read',
        tags: ['Remote Work', 'Survey', 'Workplace', 'Trends']
    },
    {
        id: 'job-1',
        title: 'Google Opens 500+ Engineering Positions Globally',
        summary: 'Tech giant announces massive hiring initiative across multiple departments including AI, Cloud, and Android development.',
        content: `Google has announced one of its largest hiring initiatives in recent years, opening over 500 engineering positions across its global offices.

**Open Positions Include:**

**Software Engineering:**
- Senior Software Engineers (AI/ML)
- Cloud Infrastructure Engineers
- Android Developers
- Full-Stack Engineers
- DevOps Engineers

**Locations:**
- Mountain View, CA
- New York, NY
- London, UK
- Bangalore, India
- Tokyo, Japan
- Remote positions available

**What Google Offers:**

- Competitive salaries ($150k - $300k+ depending on level)
- Comprehensive benefits package
- Stock options (RSUs)
- Learning and development opportunities
- Work on cutting-edge technology
- Flexible work arrangements

**Requirements:**

- Bachelor's degree in Computer Science or related field
- 3+ years of software development experience
- Strong problem-solving skills
- Experience with modern programming languages
- Passion for innovation

**How to Apply:**

Applications are now open on Google Careers website. The hiring process includes:
1. Online application
2. Technical phone screen
3. Virtual or on-site interviews
4. Team matching

**Application Deadline:** Rolling basis until positions are filled

Visit careers.google.com to apply today!`,
        category: 'job-opening',
        source: 'Google Careers',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        readTime: '3 min read',
        tags: ['Google', 'Hiring', 'Engineering', 'Jobs'],
        url: 'https://careers.google.com'
    },
    {
        id: 'job-2',
        title: 'Startup Boom: 1000+ New Tech Jobs in Y Combinator Companies',
        summary: 'Y Combinator\'s latest batch of startups is hiring aggressively, offering equity and ground-floor opportunities.',
        content: `The latest Y Combinator batch has graduated, and these startups are now in aggressive hiring mode, creating over 1,000 new tech positions.

**Why Join a YC Startup?**

**Equity Opportunities:**
- Significant equity grants (0.1% - 2%)
- Early employee advantages
- Potential for life-changing returns

**Career Growth:**
- Rapid advancement opportunities
- Wear multiple hats
- Direct impact on product and company
- Learn from experienced founders

**Top Hiring Companies:**

1. **HealthTech AI** - 50 positions
   - ML Engineers, Product Managers
   - Remote-friendly
   - $120k - $180k + equity

2. **FinFlow** - 30 positions
   - Backend Engineers, Frontend Developers
   - San Francisco based
   - $130k - $200k + equity

3. **EduConnect** - 40 positions
   - Full-Stack Engineers, Designers
   - Hybrid work model
   - $110k - $170k + equity

**Common Requirements:**
- 2+ years experience
- Startup mindset
- Self-motivated
- Comfortable with ambiguity

**Benefits:**
- Competitive salaries
- Health insurance
- Flexible PTO
- Learning budget
- Latest tech stack

**How to Apply:**

Visit workatastartup.com to browse all YC startup jobs. Applications are reviewed within 48 hours.

**Pro Tip:** Highlight your ability to work in fast-paced environments and your passion for the startup's mission.`,
        category: 'job-opening',
        source: 'Y Combinator',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        readTime: '4 min read',
        tags: ['Startups', 'Y Combinator', 'Jobs', 'Equity']
    },
    {
        id: 'news-3',
        title: 'Tech Salaries Surge: Average Developer Compensation Up 15%',
        summary: 'New data shows significant salary increases across all tech roles, with senior positions seeing the biggest gains.',
        content: `A new compensation report reveals that tech salaries have increased by an average of 15% year-over-year, with some roles seeing even higher gains.

**Salary Highlights by Role:**

**Software Engineers:**
- Junior: $80k - $120k (+12%)
- Mid-level: $120k - $180k (+15%)
- Senior: $180k - $250k (+18%)
- Staff+: $250k - $400k+ (+20%)

**Specialized Roles:**
- ML Engineers: $150k - $300k (+22%)
- DevOps Engineers: $130k - $220k (+16%)
- Security Engineers: $140k - $240k (+19%)
- Data Scientists: $120k - $200k (+14%)

**Factors Driving Increases:**

1. **Talent Shortage**: High demand, limited supply
2. **Remote Work**: Geographic arbitrage
3. **Inflation**: Cost of living adjustments
4. **Competition**: Companies competing for top talent
5. **New Technologies**: AI/ML expertise premium

**Regional Variations:**

- **San Francisco Bay Area**: Highest absolute salaries
- **Austin, TX**: Fastest growing market
- **Remote**: Increasingly competitive
- **International**: Narrowing gap with US salaries

**Total Compensation:**

Remember, base salary is just one component. Total comp includes:
- Stock options/RSUs
- Bonuses
- Benefits
- 401k matching
- Learning budgets

**Negotiation Tips:**

1. Research market rates
2. Highlight unique skills
3. Consider total compensation
4. Don't accept first offer
5. Be willing to walk away

**Looking Ahead:**

Experts predict continued salary growth in 2024, especially for AI/ML roles and senior positions. Now is a great time to negotiate or explore new opportunities.`,
        category: 'news',
        source: 'Levels.fyi',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        readTime: '6 min read',
        tags: ['Salaries', 'Compensation', 'Tech Industry', 'Career']
    },
    {
        id: 'job-3',
        title: 'Microsoft Azure Team: 200 Cloud Engineers Needed',
        summary: 'Microsoft is expanding its Azure division with immediate openings for cloud infrastructure and security engineers.',
        content: `Microsoft is significantly expanding its Azure cloud division, creating 200 new positions for cloud engineers across multiple specializations.

**Open Positions:**

**Cloud Infrastructure:**
- Cloud Solutions Architects (50 positions)
- Site Reliability Engineers (40 positions)
- Network Engineers (30 positions)

**Security:**
- Cloud Security Engineers (35 positions)
- Identity & Access Management Specialists (20 positions)

**Development:**
- Azure Platform Engineers (25 positions)

**Locations:**
- Redmond, WA (Primary)
- Austin, TX
- Dublin, Ireland
- Remote (US-based)

**Compensation Package:**

- Base Salary: $140k - $220k
- Stock Awards: $50k - $150k/year
- Performance Bonus: 10-20%
- Signing Bonus: Up to $50k
- Relocation Assistance: Available

**Requirements:**

**Must Have:**
- 5+ years in cloud infrastructure
- Azure certifications (or equivalent)
- Experience with Kubernetes, Docker
- Strong networking knowledge
- Security best practices

**Nice to Have:**
- Multi-cloud experience (AWS, GCP)
- Infrastructure as Code (Terraform, ARM)
- Programming skills (Python, Go, C#)
- DevOps background

**Why Join Azure Team?**

- Work on global-scale infrastructure
- Cutting-edge cloud technology
- Excellent work-life balance
- Comprehensive benefits
- Career growth opportunities
- Hybrid work model

**Interview Process:**

1. Recruiter screening (30 min)
2. Technical phone interview (1 hour)
3. Virtual on-site (4-5 hours)
   - System design
   - Coding
   - Behavioral
   - Architecture discussion

**Application Process:**

Apply through Microsoft Careers portal. Include:
- Updated resume
- Azure certifications
- GitHub/portfolio (optional)
- Cover letter highlighting cloud experience

**Timeline:** Hiring immediately, with start dates flexible based on candidate availability.

Apply now at careers.microsoft.com/azure`,
        category: 'job-opening',
        source: 'Microsoft Careers',
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        readTime: '5 min read',
        tags: ['Microsoft', 'Azure', 'Cloud', 'Engineering'],
        url: 'https://careers.microsoft.com'
    }
]

export default function NewsJobs() {
    const [selectedCategory, setSelectedCategory] = useState<'all' | 'news' | 'job-opening'>('all')
    const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null)
    const [viewMode, setViewMode] = useState<'grid' | 'article'>('grid')

    const filteredItems = selectedCategory === 'all'
        ? mockNewsItems
        : mockNewsItems.filter(item => item.category === selectedCategory)

    const handleItemClick = (item: NewsItem) => {
        setSelectedItem(item)
        setViewMode('article')
    }

    const handleBack = () => {
        setViewMode('grid')
        setSelectedItem(null)
    }

    const formatDate = (date: Date) => {
        const now = new Date()
        const diffTime = Math.abs(now.getTime() - date.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays === 1) return 'Yesterday'
        if (diffDays < 7) return `${diffDays} days ago`
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }

    // Article View
    if (viewMode === 'article' && selectedItem) {
        return (
            <div className="w-full max-w-4xl mx-auto p-4">
                {/* Back Button */}
                <button
                    onClick={handleBack}
                    className="flex items-center gap-2 mb-6 px-4 py-2 bg-surface-light dark:bg-surface-dark rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors text-text_primary-light dark:text-text_primary-dark"
                >
                    <X size={20} className="rotate-180" />
                    Back to News
                </button>

                {/* Article Header */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
                    {/* Image */}
                    {selectedItem.image && (
                        <div className="h-64 md:h-96 overflow-hidden">
                            <img
                                src={selectedItem.image}
                                alt={selectedItem.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {/* Content */}
                    <div className="p-6 md:p-8">
                        {/* Category Badge */}
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${selectedItem.category === 'news'
                                ? 'bg-primary/10 text-primary'
                                : 'bg-accent/10 text-accent'
                                }`}>
                                {selectedItem.category === 'news' ? '📰 Industry News' : '💼 Job Opening'}
                            </span>
                            <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                {selectedItem.readTime}
                            </span>
                        </div>

                        {/* Title */}
                        <h1 className="text-3xl md:text-4xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
                            {selectedItem.title}
                        </h1>

                        {/* Meta */}
                        <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b border-border-light/50 dark:border-border-dark/50 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            <span className="flex items-center gap-1">
                                <Calendar size={16} />
                                {formatDate(selectedItem.date)}
                            </span>
                            <span>•</span>
                            <span className="font-medium">{selectedItem.source}</span>
                            {selectedItem.url && (
                                <>
                                    <span>•</span>
                                    <a
                                        href={selectedItem.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1 text-primary hover:underline"
                                    >
                                        <ExternalLink size={16} />
                                        Visit Source
                                    </a>
                                </>
                            )}
                        </div>

                        {/* Article Content */}
                        <div className="prose prose-lg dark:prose-invert max-w-none">
                            {selectedItem.content.split('\n\n').map((paragraph, index) => {
                                // Handle bold headings
                                if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                                    return (
                                        <h3 key={index} className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mt-8 mb-4">
                                            {paragraph.replace(/\*\*/g, '')}
                                        </h3>
                                    )
                                }
                                // Handle list items
                                if (paragraph.startsWith('- ')) {
                                    return (
                                        <li key={index} className="text-text_primary-light dark:text-text_primary-dark ml-6 mb-2 list-disc">
                                            {paragraph.substring(2).split('**').map((part, i) =>
                                                i % 2 === 0 ? part : <strong key={i} className="font-semibold">{part}</strong>
                                            )}
                                        </li>
                                    )
                                }
                                // Regular paragraphs
                                return (
                                    <p key={index} className="text-text_primary-light dark:text-text_primary-dark mb-4 leading-relaxed text-base">
                                        {paragraph.split('**').map((part, i) =>
                                            i % 2 === 0 ? part : <strong key={i} className="font-semibold">{part}</strong>
                                        )}
                                    </p>
                                )
                            })}
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border-light/50 dark:border-border-dark/50">
                            {selectedItem.tags.map((tag) => (
                                <span key={tag} className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // Grid View
    return (
        <div className="w-full max-w-7xl mx-auto p-4">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-primary/10 rounded-xl">
                        <Newspaper size={24} className="text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                            News & Job Openings
                        </h1>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            Stay updated with industry news and latest job opportunities
                        </p>
                    </div>
                </div>

                {/* Category Filter */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setSelectedCategory('all')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === 'all'
                            ? 'bg-primary text-black'
                            : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setSelectedCategory('news')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === 'news'
                            ? 'bg-primary text-black'
                            : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                            }`}
                    >
                        <Newspaper size={16} />
                        Industry News
                    </button>
                    <button
                        onClick={() => setSelectedCategory('job-opening')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === 'job-opening'
                            ? 'bg-accent text-black'
                            : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-accent/10'
                            }`}
                    >
                        <Briefcase size={16} />
                        Job Openings
                    </button>
                </div>
            </div>

            {/* Tiles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all duration-200 cursor-pointer group"
                    >
                        {/* Image */}
                        {item.image && (
                            <div className="h-40 overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                        )}

                        {/* Content */}
                        <div className="p-4">
                            {/* Category Badge */}
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${item.category === 'news'
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-accent/10 text-accent'
                                    }`}>
                                    {item.category === 'news' ? (
                                        <span className="flex items-center gap-1">
                                            <Newspaper size={12} />
                                            News
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1">
                                            <Briefcase size={12} />
                                            Job Opening
                                        </span>
                                    )}
                                </span>
                                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                    {item.readTime}
                                </span>
                            </div>

                            {/* Title */}
                            <h3 className="font-bold text-text_primary-light dark:text-text_primary-dark mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                {item.title}
                            </h3>

                            {/* Summary */}
                            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-3 line-clamp-2">
                                {item.summary}
                            </p>

                            {/* Meta */}
                            <div className="flex items-center justify-between text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                <span className="flex items-center gap-1">
                                    <Calendar size={12} />
                                    {formatDate(item.date)}
                                </span>
                                <span className="font-medium">{item.source}</span>
                            </div>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-1 mt-3">
                                {item.tags.slice(0, 3).map((tag) => (
                                    <span key={tag} className="px-2 py-0.5 bg-background-light dark:bg-background-dark text-xs rounded">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    )
}
