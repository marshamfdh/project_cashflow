    export interface User {
        id: number
        name: string
        email: string
        avatar: string | null
        phone_number: string | null
        status: boolean
        role: string
        deleted_at: string | null
        is_verified: boolean
    }
