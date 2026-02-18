/// <reference types="h3" />

// Nuxt 3 auto-imports are available globally in server routes
// These declarations ensure TypeScript recognizes them

declare global {
  // h3 utilities (auto-imported by Nuxt)
  function defineEventHandler(handler: (event: any) => any): any
  function getQuery(event: any): any
  function getRouterParam(event: any, name: string): string | undefined
  function readBody(event: any): Promise<any>
  function createError(options: { statusCode: number; message: string; data?: any }): Error
}

export {}
