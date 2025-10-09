export const mockJobs = [
    {
      id: '1',
      title: 'Senior Frontend Engineer',
      company: 'AquaTech Innovations',
      type: 'Full-time',
      location: 'Remote',
      shortDescription: 'We are seeking a seasoned React developer to build our next-generation water management platform. Focus on performance and clean architecture.',
      skillsRequired: ['React', 'TypeScript', 'Tailwind CSS', 'Redux', 'GraphQL'],
      salary: '$120,000 - $150,000',
      hashtags: ['#react', '#remote', '#senior'],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      matchPercentage: 95
    },
    {
      id: '2',
      title: 'Product Designer (UX/UI)',
      company: 'Coral Design Studio',
      type: 'Full-time',
      location: 'San Francisco, CA',
      shortDescription: 'Join our team to create beautiful, user-centered experiences. We need someone who can translate complex problems into intuitive designs.',
      skillsRequired: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
      salary: '$110,000 - $130,000',
      hashtags: ['#design', '#ux', '#product'],
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      matchPercentage: 87,
      commentsEnabled: false // Example: comments disabled
    },
    {
      id: '3',
      title: 'DevOps Cloud Engineer',
      company: 'Deep Blue Compute',
      type: 'Contract',
      location: 'Austin, TX',
      shortDescription: 'Help us scale our infrastructure using modern cloud technologies. Automation and security are key focuses for this role.',
      skillsRequired: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Python'],
      salary: '$130,000 - $160,000',
      hashtags: ['#devops', '#cloud', '#contract'],
      createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
      matchPercentage: 92
    },
]

export const timeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
    let interval = Math.floor(seconds / 31536000)
    if (interval > 1) return interval + " years ago"
    interval = Math.floor(seconds / 2592000)
    if (interval > 1) return interval + " months ago"
    interval = Math.floor(seconds / 86400)
    if (interval > 1) return interval + " days ago"
    interval = Math.floor(seconds / 3600)
    if (interval > 1) return interval + " hours ago"
    interval = Math.floor(seconds / 60)
    if (interval > 1) return interval + " minutes ago"
    return Math.floor(seconds) + " seconds ago"
}
