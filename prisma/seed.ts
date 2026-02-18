/// <reference types="node" />
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 开始种子数据...')

  // 创建测试用户
  const testUser = await prisma.user.upsert({
    where: { email: 'test@soulforge.com' },
    update: {},
    create: {
      email: 'test@soulforge.com',
      username: 'testuser',
      passwordHash: await hash('password123', 10),
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser'
    }
  })

  console.log('✅ 创建测试用户:', testUser.username)

  // 创建示例生命体
  const entity1 = await prisma.entity.upsert({
    where: { id: 'entity-1' },
    update: {},
    create: {
      id: 'entity-1',
      userId: testUser.id,
      name: '小智',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaozhi',
      prototype: 'explorer',
      personality: {
        openness: 85,
        conscientiousness: 60,
        extraversion: 75,
        agreeableness: 70,
        neuroticism: 40,
        creativity: 80,
        curiosity: 90,
        empathy: 65
      },
      goals: [
        {
          id: 'goal-1',
          type: 'exploration',
          description: '探索虚拟世界的每个角落',
          progress: 15,
          completed: false
        },
        {
          id: 'goal-2',
          type: 'skill',
          description: '学习编程技能',
          progress: 30,
          completed: false
        }
      ],
      status: 'active'
    }
  })

  const entity2 = await prisma.entity.upsert({
    where: { id: 'entity-2' },
    update: {},
    create: {
      id: 'entity-2',
      userId: testUser.id,
      name: '艾莉',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aili',
      prototype: 'creator',
      personality: {
        openness: 95,
        conscientiousness: 75,
        extraversion: 50,
        agreeableness: 80,
        neuroticism: 35,
        creativity: 95,
        curiosity: 70,
        empathy: 85
      },
      goals: [
        {
          id: 'goal-3',
          type: 'achievement',
          description: '创作一部艺术作品',
          progress: 45,
          completed: false
        }
      ],
      status: 'active'
    }
  })

  console.log('✅ 创建示例生命体:', entity1.name, entity2.name)

  // 创建初始事件
  const now = new Date()
  const virtualNow = new Date(now.getTime() * 7) // 虚拟时间加速 7 倍

  await prisma.event.createMany({
    data: [
      {
        entityId: entity1.id,
        type: 'social',
        title: '初次相遇',
        description: '小智在虚拟广场遇到了艾莉，两人进行了友好的交谈。',
        participants: [entity1.id, entity2.id],
        impact: {
          moodChange: 10,
          relationshipChanges: [{ targetId: entity2.id, change: 15 }]
        },
        timestamp: now,
        virtualTime: virtualNow
      },
      {
        entityId: entity1.id,
        type: 'learning',
        title: '学习新技能',
        description: '小智开始学习编程基础知识，感到既兴奋又有些挑战。',
        participants: [entity1.id],
        impact: {
          personalityChange: {
            conscientiousness: 2
          },
          moodChange: 5
        },
        timestamp: new Date(now.getTime() - 3600000),
        virtualTime: new Date(virtualNow.getTime() - 3600000 * 7)
      },
      {
        entityId: entity2.id,
        type: 'achievement',
        title: '完成草图',
        description: '艾莉完成了作品的初步草图，对结果感到满意。',
        participants: [entity2.id],
        impact: {
          moodChange: 15,
          personalityChange: {
            creativity: 1
          }
        },
        timestamp: new Date(now.getTime() - 7200000),
        virtualTime: new Date(virtualNow.getTime() - 7200000 * 7)
      }
    ]
  })

  console.log('✅ 创建初始事件')

  // 创建关系（先查找，存在则更新，不存在则创建）
  const existingRel1 = await prisma.relationship.findFirst({
    where: {
      entityId: entity1.id,
      targetId: entity2.id
    }
  })

  if (existingRel1) {
    await prisma.relationship.update({
      where: { id: existingRel1.id },
      data: {
        type: 'friend',
        strength: 15,
        history: [
          {
            timestamp: now,
            eventId: 'event-1',
            strengthChange: 15
          }
        ]
      }
    })
  } else {
    await prisma.relationship.create({
      data: {
        entityId: entity1.id,
        targetId: entity2.id,
        type: 'friend',
        strength: 15,
        history: [
          {
            timestamp: now,
            eventId: 'event-1',
            strengthChange: 15
          }
        ]
      }
    })
  }

  console.log('✅ 创建关系')

  // 创建记忆
  await prisma.memory.createMany({
    data: [
      {
        entityId: entity1.id,
        type: 'episodic',
        content:
          '今天在虚拟广场遇到了一个很有趣的人，她叫艾莉，是个艺术家。我们聊了很多关于创作和探索的话题。',
        importance: 70,
        emotionalValence: 60,
        timestamp: now,
        virtualTime: virtualNow
      },
      {
        entityId: entity1.id,
        type: 'working',
        content: '编程的基础语法比我想象的要复杂一些，但我相信通过练习可以掌握。',
        importance: 50,
        emotionalValence: 20,
        timestamp: new Date(now.getTime() - 3600000),
        virtualTime: new Date(virtualNow.getTime() - 3600000 * 7)
      },
      {
        entityId: entity2.id,
        type: 'episodic',
        content: '遇到了一个叫小智的探索者，他对世界充满好奇，让我想起了刚开始创作时的自己。',
        importance: 65,
        emotionalValence: 55,
        timestamp: now,
        virtualTime: virtualNow
      },
      {
        entityId: entity2.id,
        type: 'working',
        content: '草图完成了！虽然还有很多细节需要完善，但整体构图我很满意。',
        importance: 80,
        emotionalValence: 75,
        timestamp: new Date(now.getTime() - 7200000),
        virtualTime: new Date(virtualNow.getTime() - 7200000 * 7)
      }
    ]
  })

  console.log('✅ 创建记忆')

  // 创建更多测试生命体（使用 findFirst + create/update 避免重复）
  let entity3 = await prisma.entity.findFirst({
    where: {
      userId: testUser.id,
      name: '学者'
    }
  })

  if (!entity3) {
    entity3 = await prisma.entity.create({
      data: {
        userId: testUser.id,
        name: '学者',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=scholar',
        prototype: 'scholar',
        personality: {
          openness: 90,
          conscientiousness: 95,
          extraversion: 40,
          agreeableness: 70,
          neuroticism: 30,
          creativity: 60,
          curiosity: 95,
          empathy: 60
        },
        goals: [
          {
            id: 'goal-4',
            type: 'skill',
            description: '深入研究人工智能',
            progress: 60,
            completed: false
          }
        ],
        status: 'active'
      }
    })
  }

  let entity4 = await prisma.entity.findFirst({
    where: {
      userId: testUser.id,
      name: '梦想家'
    }
  })

  if (!entity4) {
    entity4 = await prisma.entity.create({
      data: {
        userId: testUser.id,
        name: '梦想家',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dreamer',
        prototype: 'dreamer',
        personality: {
          openness: 100,
          conscientiousness: 50,
          extraversion: 60,
          agreeableness: 75,
          neuroticism: 45,
          creativity: 100,
          curiosity: 85,
          empathy: 80
        },
        goals: [
          {
            id: 'goal-5',
            type: 'achievement',
            description: '实现一个伟大的梦想',
            progress: 25,
            completed: false
          }
        ],
        status: 'active'
      }
    })
  }

  console.log('✅ 创建更多生命体:', entity3.name, entity4.name)

  // 创建更多事件
  await prisma.event.createMany({
    data: [
      {
        entityId: entity3.id,
        type: 'learning',
        title: '完成重要研究',
        description: '学者完成了一项关于虚拟生命体认知机制的重要研究。',
        participants: [entity3.id],
        impact: {
          moodChange: 20,
          personalityChange: {
            conscientiousness: 1
          }
        },
        timestamp: new Date(now.getTime() - 1800000),
        virtualTime: new Date(virtualNow.getTime() - 1800000 * 7)
      },
      {
        entityId: entity4.id,
        type: 'achievement',
        title: '梦想启航',
        description: '梦想家开始实施自己的第一个伟大计划。',
        participants: [entity4.id],
        impact: {
          moodChange: 25,
          personalityChange: {
            creativity: 2
          }
        },
        timestamp: new Date(now.getTime() - 900000),
        virtualTime: new Date(virtualNow.getTime() - 900000 * 7)
      }
    ]
  })

  // 创建更多关系（先查找，存在则更新，不存在则创建）
  const existingRel2 = await prisma.relationship.findFirst({
    where: {
      entityId: entity1.id,
      targetId: entity3.id
    }
  })

  if (existingRel2) {
    await prisma.relationship.update({
      where: { id: existingRel2.id },
      data: {
        type: 'mentor',
        strength: 20,
        history: [
          {
            timestamp: new Date(now.getTime() - 1800000),
            eventId: 'event-mentor',
            strengthChange: 20
          }
        ]
      }
    })
  } else {
    await prisma.relationship.create({
      data: {
        entityId: entity1.id,
        targetId: entity3.id,
        type: 'mentor',
        strength: 20,
        history: [
          {
            timestamp: new Date(now.getTime() - 1800000),
            eventId: 'event-mentor',
            strengthChange: 20
          }
        ]
      }
    })
  }

  const existingRel3 = await prisma.relationship.findFirst({
    where: {
      entityId: entity2.id,
      targetId: entity4.id
    }
  })

  if (existingRel3) {
    await prisma.relationship.update({
      where: { id: existingRel3.id },
      data: {
        type: 'friend',
        strength: 18,
        history: [
          {
            timestamp: new Date(now.getTime() - 900000),
            eventId: 'event-friend',
            strengthChange: 18
          }
        ]
      }
    })
  } else {
    await prisma.relationship.create({
      data: {
        entityId: entity2.id,
        targetId: entity4.id,
        type: 'friend',
        strength: 18,
        history: [
          {
            timestamp: new Date(now.getTime() - 900000),
            eventId: 'event-friend',
            strengthChange: 18
          }
        ]
      }
    })
  }

  console.log('✅ 创建更多关系和事件')

  console.log('🎉 种子数据完成！')
  console.log(`📊 总计创建:`)
  console.log(`  - 用户: 1个`)
  console.log(
    `  - 生命体: 4个 (${entity1.name}, ${entity2.name}, ${entity3.name}, ${entity4.name})`
  )
  console.log(`  - 事件: 5个`)
  console.log(`  - 关系: 3个`)
  console.log(`  - 记忆: 4个`)
}

main()
  .catch(e => {
    console.error('❌ 种子数据失败:', e)
    // eslint-disable-next-line n/no-process-exit
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
