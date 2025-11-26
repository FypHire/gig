import { getSession, runQuery } from './neo4j'

/**
 * Knowledge Graph Manager for FYPHire
 * Manages relationships between Users, Skills, Jobs, Courses, and Companies
 */

export interface GraphNode {
  id: string
  type: 'User' | 'Skill' | 'Job' | 'Course' | 'Company' | 'Roadmap' | 'Project'
  properties: Record<string, any>
}

export interface GraphRelationship {
  from: string
  to: string
  type: string
  properties?: Record<string, any>
}

export class KnowledgeGraph {
  /**
   * Initialize the graph schema with constraints and indexes
   */
  static async initializeSchema(): Promise<void> {
    const session = await getSession()
    try {
      // Create constraints for unique IDs
      await session.run('CREATE CONSTRAINT user_id IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE')
      await session.run('CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE')
      await session.run('CREATE CONSTRAINT job_id IF NOT EXISTS FOR (j:Job) REQUIRE j.id IS UNIQUE')
      await session.run('CREATE CONSTRAINT course_id IF NOT EXISTS FOR (c:Course) REQUIRE c.id IS UNIQUE')
      await session.run('CREATE CONSTRAINT company_id IF NOT EXISTS FOR (co:Company) REQUIRE co.id IS UNIQUE')
      await session.run('CREATE CONSTRAINT roadmap_id IF NOT EXISTS FOR (r:Roadmap) REQUIRE r.id IS UNIQUE')

      // Create indexes for faster queries
      await session.run('CREATE INDEX skill_level IF NOT EXISTS FOR (s:Skill) ON (s.category)')
      await session.run('CREATE INDEX job_title IF NOT EXISTS FOR (j:Job) ON (j.title)')
      await session.run('CREATE INDEX user_professional IF NOT EXISTS FOR (u:User) ON (u.isProfessional)')

      console.log('✅ Knowledge graph schema initialized')
    } catch (error) {
      console.error('Error initializing schema:', error)
    } finally {
      await session.close()
    }
  }

  /**
   * Sync user data from MongoDB to Neo4j
   */
  static async syncUser(user: {
    _id: string
    name: string
    email: string
    isProfessional: boolean
    skills?: string[]
    experience?: any[]
    education?: any[]
  }): Promise<void> {
    const session = await getSession()
    try {
      // Create/update user node
      await session.run(
        `
        MERGE (u:User {id: $userId})
        SET u.name = $name,
            u.email = $email,
            u.isProfessional = $isProfessional,
            u.updatedAt = datetime()
        `,
        {
          userId: user._id,
          name: user.name,
          email: user.email,
          isProfessional: user.isProfessional
        }
      )

      // Sync skills
      if (user.skills && user.skills.length > 0) {
        for (const skillName of user.skills) {
          await session.run(
            `
            MERGE (s:Skill {name: $skillName})
            WITH s
            MATCH (u:User {id: $userId})
            MERGE (u)-[r:HAS_SKILL]->(s)
            SET r.addedAt = COALESCE(r.addedAt, datetime())
            `,
            { skillName: skillName.toLowerCase(), userId: user._id }
          )
        }
      }

      // Sync experience (companies)
      if (user.experience && user.experience.length > 0) {
        for (const exp of user.experience) {
          if (exp.company) {
            await session.run(
              `
              MERGE (c:Company {name: $companyName})
              WITH c
              MATCH (u:User {id: $userId})
              MERGE (u)-[r:WORKED_AT]->(c)
              SET r.position = $position,
                  r.startDate = $startDate,
                  r.endDate = $endDate,
                  r.duration = $duration
              `,
              {
                userId: user._id,
                companyName: exp.company,
                position: exp.position || '',
                startDate: exp.startDate || '',
                endDate: exp.endDate || '',
                duration: exp.duration || ''
              }
            )
          }
        }
      }

      console.log(`✅ User ${user.name} synced to knowledge graph`)
    } catch (error) {
      console.error('Error syncing user:', error)
    } finally {
      await session.close()
    }
  }

  /**
   * Sync job posting to Neo4j
   */
  static async syncJob(job: {
    _id: string
    title: string
    postedBy: string
    skillsRequired?: string[]
    tags?: string[]
    jobType?: string
    salary?: string
    location?: string
  }): Promise<void> {
    const session = await getSession()
    try {
      // Create job node
      await session.run(
        `
        MERGE (j:Job {id: $jobId})
        SET j.title = $title,
            j.jobType = $jobType,
            j.salary = $salary,
            j.location = $location,
            j.updatedAt = datetime()
        `,
        {
          jobId: job._id,
          title: job.title,
          jobType: job.jobType || '',
          salary: job.salary || '',
          location: job.location || ''
        }
      )

      // Link to poster
      await session.run(
        `
        MATCH (u:User {id: $userId})
        MATCH (j:Job {id: $jobId})
        MERGE (u)-[r:POSTED]->(j)
        SET r.postedAt = COALESCE(r.postedAt, datetime())
        `,
        { userId: job.postedBy, jobId: job._id }
      )

      // Link required skills
      if (job.skillsRequired && job.skillsRequired.length > 0) {
        for (const skill of job.skillsRequired) {
          await session.run(
            `
            MERGE (s:Skill {name: $skillName})
            WITH s
            MATCH (j:Job {id: $jobId})
            MERGE (j)-[r:REQUIRES_SKILL]->(s)
            `,
            { skillName: skill.toLowerCase(), jobId: job._id }
          )
        }
      }

      console.log(`✅ Job ${job.title} synced to knowledge graph`)
    } catch (error) {
      console.error('Error syncing job:', error)
    } finally {
      await session.close()
    }
  }

  /**
   * Sync roadmap to Neo4j
   */
  static async syncRoadmap(roadmap: {
    _id: string
    userId: string
    title: string
    goal: string
    levels: Array<{
      title: string
      keyConcepts?: string[]
      courses?: Array<{ id: string; title: string; platform: string }>
    }>
  }): Promise<void> {
    const session = await getSession()
    try {
      // Create roadmap node
      await session.run(
        `
        MERGE (r:Roadmap {id: $roadmapId})
        SET r.title = $title,
            r.goal = $goal,
            r.updatedAt = datetime()
        `,
        {
          roadmapId: roadmap._id,
          title: roadmap.title,
          goal: roadmap.goal
        }
      )

      // Link to user
      await session.run(
        `
        MATCH (u:User {id: $userId})
        MATCH (r:Roadmap {id: $roadmapId})
        MERGE (u)-[rel:HAS_ROADMAP]->(r)
        `,
        { userId: roadmap.userId, roadmapId: roadmap._id }
      )

      // Sync skills from key concepts
      for (const level of roadmap.levels) {
        if (level.keyConcepts) {
          for (const concept of level.keyConcepts) {
            await session.run(
              `
              MERGE (s:Skill {name: $skillName})
              WITH s
              MATCH (r:Roadmap {id: $roadmapId})
              MERGE (r)-[rel:TEACHES_SKILL]->(s)
              `,
              { skillName: concept.toLowerCase(), roadmapId: roadmap._id }
            )
          }
        }

        // Sync courses
        if (level.courses) {
          for (const course of level.courses) {
            await session.run(
              `
              MERGE (c:Course {id: $courseId})
              SET c.title = $title,
                  c.platform = $platform
              WITH c
              MATCH (r:Roadmap {id: $roadmapId})
              MERGE (r)-[rel:INCLUDES_COURSE]->(c)
              `,
              {
                courseId: course.id,
                title: course.title,
                platform: course.platform,
                roadmapId: roadmap._id
              }
            )
          }
        }
      }

      console.log(`✅ Roadmap ${roadmap.title} synced to knowledge graph`)
    } catch (error) {
      console.error('Error syncing roadmap:', error)
    } finally {
      await session.close()
    }
  }

  /**
   * Create user connection (follow/sync)
   */
  static async createUserConnection(userId1: string, userId2: string): Promise<void> {
    await runQuery(
      `
      MATCH (u1:User {id: $userId1})
      MATCH (u2:User {id: $userId2})
      MERGE (u1)-[r:CONNECTED_WITH]->(u2)
      SET r.connectedAt = datetime()
      `,
      { userId1, userId2 }
    )
  }

  /**
   * Record job application
   */
  static async recordJobApplication(userId: string, jobId: string, status: string = 'applied'): Promise<void> {
    await runQuery(
      `
      MATCH (u:User {id: $userId})
      MATCH (j:Job {id: $jobId})
      MERGE (u)-[r:APPLIED_TO]->(j)
      SET r.status = $status,
          r.appliedAt = COALESCE(r.appliedAt, datetime()),
          r.updatedAt = datetime()
      `,
      { userId, jobId, status }
    )
  }

  /**
   * Record course completion
   */
  static async recordCourseCompletion(userId: string, courseId: string): Promise<void> {
    await runQuery(
      `
      MATCH (u:User {id: $userId})
      MATCH (c:Course {id: $courseId})
      MERGE (u)-[r:COMPLETED]->(c)
      SET r.completedAt = datetime()
      `,
      { userId, courseId }
    )
  }

  /**
   * Get personalized job recommendations based on graph analysis
   */
  static async getJobRecommendations(userId: string, limit: number = 10): Promise<any[]> {
    const results = await runQuery(
      `
      MATCH (u:User {id: $userId})-[:HAS_SKILL]->(s:Skill)
      MATCH (j:Job)-[:REQUIRES_SKILL]->(s)
      WHERE NOT (u)-[:APPLIED_TO]->(j)
      WITH j, COUNT(DISTINCT s) as skillMatches, COLLECT(DISTINCT s.name) as matchedSkills
      MATCH (j)<-[:POSTED]-(poster:User)
      OPTIONAL MATCH (j)-[:REQUIRES_SKILL]->(allSkills:Skill)
      WITH j, poster, skillMatches, matchedSkills, 
           COUNT(DISTINCT allSkills) as totalSkills,
           COLLECT(DISTINCT allSkills.name) as allRequiredSkills
      WITH j, poster, skillMatches, matchedSkills, allRequiredSkills,
           CASE WHEN totalSkills > 0 
                THEN toFloat(skillMatches) / totalSkills 
                ELSE 0 
           END as matchScore
      ORDER BY matchScore DESC, skillMatches DESC
      LIMIT $limit
      RETURN j.id as jobId, 
             j.title as title,
             j.jobType as jobType,
             j.salary as salary,
             j.location as location,
             poster.name as postedBy,
             matchScore,
             skillMatches,
             matchedSkills,
             allRequiredSkills
      `,
      { userId, limit }
    )

    return results
  }

  /**
   * Get course recommendations based on skills gap analysis
   */
  static async getCourseRecommendations(userId: string, limit: number = 10): Promise<any[]> {
    const results = await runQuery(
      `
      MATCH (u:User {id: $userId})
      OPTIONAL MATCH (u)-[:HAS_SKILL]->(userSkills:Skill)
      WITH u, COLLECT(DISTINCT userSkills.name) as currentSkills
      
      // Find skills from jobs the user might be interested in
      MATCH (j:Job)-[:REQUIRES_SKILL]->(s:Skill)
      WHERE NOT s.name IN currentSkills
      WITH u, currentSkills, s, COUNT(DISTINCT j) as jobDemand
      
      // Find courses that teach these skills
      MATCH (c:Course)<-[:INCLUDES_COURSE]-(r:Roadmap)-[:TEACHES_SKILL]->(s)
      WHERE NOT (u)-[:COMPLETED]->(c)
      WITH c, s, jobDemand, currentSkills
      ORDER BY jobDemand DESC
      LIMIT $limit
      RETURN DISTINCT c.id as courseId,
             c.title as title,
             c.platform as platform,
             s.name as skillTaught,
             jobDemand
      `,
      { userId, limit }
    )

    return results
  }

  /**
   * Get similar users based on skills and experience
   */
  static async getSimilarUsers(userId: string, limit: number = 10): Promise<any[]> {
    const results = await runQuery(
      `
      MATCH (u:User {id: $userId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(similar:User)
      WHERE similar.id <> $userId
      WITH similar, COUNT(DISTINCT s) as sharedSkills
      OPTIONAL MATCH (similar)-[:WORKED_AT]->(c:Company)
      WITH similar, sharedSkills, COLLECT(DISTINCT c.name) as companies
      ORDER BY sharedSkills DESC
      LIMIT $limit
      RETURN similar.id as userId,
             similar.name as name,
             similar.email as email,
             similar.isProfessional as isProfessional,
             sharedSkills,
             companies
      `,
      { userId, limit }
    )

    return results
  }

  /**
   * Get skill recommendations based on career path analysis
   */
  static async getSkillRecommendations(userId: string, limit: number = 10): Promise<any[]> {
    const results = await runQuery(
      `
      MATCH (u:User {id: $userId})-[:HAS_SKILL]->(s:Skill)
      WITH u, COLLECT(s.name) as userSkills
      
      // Find users with similar skills who have additional skills
      MATCH (similar:User)-[:HAS_SKILL]->(commonSkill:Skill)
      WHERE commonSkill.name IN userSkills AND similar.id <> u.id
      WITH u, userSkills, similar, COUNT(DISTINCT commonSkill) as overlap
      WHERE overlap >= 3
      
      // Get their additional skills
      MATCH (similar)-[:HAS_SKILL]->(additionalSkill:Skill)
      WHERE NOT additionalSkill.name IN userSkills
      
      // Check demand for these skills in job market
      OPTIONAL MATCH (j:Job)-[:REQUIRES_SKILL]->(additionalSkill)
      WITH additionalSkill, COUNT(DISTINCT j) as jobDemand, COUNT(DISTINCT similar) as userCount
      ORDER BY jobDemand DESC, userCount DESC
      LIMIT $limit
      RETURN additionalSkill.name as skill,
             jobDemand,
             userCount as peersWithSkill
      `,
      { userId, limit }
    )

    return results
  }

  /**
   * Get learning path recommendations (roadmaps)
   */
  static async getRoadmapRecommendations(userId: string, limit: number = 5): Promise<any[]> {
    const results = await runQuery(
      `
      MATCH (u:User {id: $userId})
      OPTIONAL MATCH (u)-[:HAS_SKILL]->(s:Skill)
      WITH u, COLLECT(DISTINCT s.name) as userSkills
      
      // Find roadmaps that teach skills user doesn't have
      MATCH (r:Roadmap)-[:TEACHES_SKILL]->(skill:Skill)
      WHERE NOT skill.name IN userSkills
      WITH r, skill, userSkills, COUNT(DISTINCT skill) as newSkillsCount
      
      // Check if these skills are in demand
      OPTIONAL MATCH (j:Job)-[:REQUIRES_SKILL]->(skill)
      WITH r, newSkillsCount, COUNT(DISTINCT j) as marketDemand
      ORDER BY marketDemand DESC, newSkillsCount DESC
      LIMIT $limit
      RETURN r.id as roadmapId,
             r.title as title,
             r.goal as goal,
             newSkillsCount,
             marketDemand
      `,
      { userId, limit }
    )

    return results
  }

  /**
   * Analyze skill gaps for a specific job
   */
  static async analyzeSkillGap(userId: string, jobId: string): Promise<any> {
    const results = await runQuery(
      `
      MATCH (u:User {id: $userId})
      MATCH (j:Job {id: $jobId})
      
      OPTIONAL MATCH (u)-[:HAS_SKILL]->(userSkills:Skill)
      OPTIONAL MATCH (j)-[:REQUIRES_SKILL]->(jobSkills:Skill)
      
      WITH u, j, 
           COLLECT(DISTINCT userSkills.name) as userSkillsList,
           COLLECT(DISTINCT jobSkills.name) as jobSkillsList
      
      WITH u, j, userSkillsList, jobSkillsList,
           [skill IN jobSkillsList WHERE skill IN userSkillsList] as matchedSkills,
           [skill IN jobSkillsList WHERE NOT skill IN userSkillsList] as missingSkills
      
      RETURN j.id as jobId,
             j.title as jobTitle,
             matchedSkills,
             missingSkills,
             SIZE(matchedSkills) as skillsMatched,
             SIZE(jobSkillsList) as skillsRequired,
             CASE WHEN SIZE(jobSkillsList) > 0 
                  THEN toFloat(SIZE(matchedSkills)) / SIZE(jobSkillsList) 
                  ELSE 0 
             END as matchPercentage
      `,
      { userId, jobId }
    )

    return results[0] || null
  }

  /**
   * Get trending skills in the job market
   */
  static async getTrendingSkills(limit: number = 20): Promise<any[]> {
    const results = await runQuery(
      `
      MATCH (j:Job)-[:REQUIRES_SKILL]->(s:Skill)
      WITH s, COUNT(DISTINCT j) as jobCount
      ORDER BY jobCount DESC
      LIMIT $limit
      RETURN s.name as skill,
             jobCount as demand
      `,
      { limit }
    )

    return results
  }

  /**
   * Get network-based recommendations (jobs from connections)
   */
  static async getNetworkJobRecommendations(userId: string, limit: number = 10): Promise<any[]> {
    const results = await runQuery(
      `
      MATCH (u:User {id: $userId})-[:CONNECTED_WITH*1..2]-(connection:User)-[:POSTED]->(j:Job)
      WHERE NOT (u)-[:APPLIED_TO]->(j)
      WITH DISTINCT j, connection, 
           CASE 
             WHEN (u)-[:CONNECTED_WITH]-(connection) THEN 1
             ELSE 2
           END as degree
      ORDER BY degree ASC, j.updatedAt DESC
      LIMIT $limit
      RETURN j.id as jobId,
             j.title as title,
             j.jobType as jobType,
             connection.name as postedBy,
             degree as connectionDegree
      `,
      { userId, limit }
    )

    return results
  }
}

export default KnowledgeGraph
