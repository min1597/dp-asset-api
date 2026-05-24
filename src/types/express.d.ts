import 'express'

declare module 'express' {
    export interface Request {
        type?: 'client' | 'server'
        uuid?: string & { __brand: 'UUID' }
        session?: string & { __brand: 'UUID' }
        authUser?: {
            id: string
            loginId: string
        } | null
    }
}
