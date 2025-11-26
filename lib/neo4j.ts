import neo4j, { Driver, Session } from 'neo4j-driver'

const NEO4J_URI = process.env.NEO4J_URI || 'neo4j://localhost:7687'
const NEO4J_USERNAME = process.env.NEO4J_USERNAME || 'neo4j'
const NEO4J_PASSWORD = process.env.NEO4J_PASSWORD || 'password'

if (!process.env.NEO4J_URI) {
  console.warn('⚠️  NEO4J_URI not set in environment variables. Using local default.')
}

let driver: Driver | null = null

export async function getDriver(): Promise<Driver> {
  if (!driver) {
    driver = neo4j.driver(
      NEO4J_URI,
      neo4j.auth.basic(NEO4J_USERNAME, NEO4J_PASSWORD),
      {
        maxConnectionPoolSize: 50,
        connectionAcquisitionTimeout: 30000,
        logging: {
          level: 'info',
          logger: (level, message) => {
            if (process.env.NODE_ENV === 'development') {
              console.log(`[Neo4j ${level}]`, message)
            }
          }
        }
      }
    )

    // Verify connectivity
    try {
      await driver.verifyConnectivity()
      console.log('✅ Neo4j connected successfully')
    } catch (error) {
      console.error('❌ Neo4j connection error:', error)
      throw error
    }
  }

  return driver
}

export async function getSession(): Promise<Session> {
  const driverInstance = await getDriver()
  return driverInstance.session()
}

export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close()
    driver = null
    console.log('Neo4j driver closed')
  }
}

// Helper to run queries with automatic session management
export async function runQuery<T = any>(
  query: string,
  params: Record<string, any> = {}
): Promise<T[]> {
  const session = await getSession()
  try {
    const result = await session.run(query, params)
    return result.records.map(record => record.toObject() as T)
  } finally {
    await session.close()
  }
}

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('exit', () => {
    closeDriver()
  })
}

export default getDriver
