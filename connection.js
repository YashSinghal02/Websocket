import Redis from 'ioredis'

// outgoing message
export const redisPublish=new Redis({
    host:'localhost',
    port:6379,
})

// incoming messages
export const redisSubscribe=new Redis({
    host:'localhost',
    port:6379,
})