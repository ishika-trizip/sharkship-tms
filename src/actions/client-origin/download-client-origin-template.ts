'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'

export type DownloadTemplateResult = {
  success: boolean
  message?: string
  data?: string
  filename?: string
}

export async function downloadClientOriginTemplate(): Promise<DownloadTemplateResult> {
  try {
    const session = await auth()
    if (!session?.accessToken) {
      return { success: false, message: 'Unauthorized - No access token found' }
    }

    const response = await fetch(`${BASE_URL}/client-origin/excel-template`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      const text = await response.text().catch(() => '')
      return {
        success: false,
        message: text || `Failed to download template: ${response.status}`,
      }
    }

    const buffer = await response.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')

    return {
      success: true,
      data: base64,
      filename: 'client-origin-import-template.xlsx',
    }
  } catch (error) {
    console.error('Error in downloadClientOriginTemplate:', error)
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to download template',
    }
  }
}
