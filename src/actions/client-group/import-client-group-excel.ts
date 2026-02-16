'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'

export type ImportExcelResult = {
  success: boolean
  message?: string
  created?: number
  skipped?: number
  skippedNames?: string[]
  /** When validation failed, backend returns error Excel; we return base64 for client to download */
  errorReportBase64?: string
  errorReportFilename?: string
}

/**
 * Uploads Excel file to backend for client group import.
 * Pass FormData with key 'file' (the Excel file).
 * On success returns JSON with created/skipped counts.
 * On validation error returns error report Excel as base64 for download.
 */
export async function importClientGroupExcel(
  formData: FormData
): Promise<ImportExcelResult> {

  const session = await auth()

  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')
  }

  const file = formData.get('file')
  if (!file || !(file instanceof Blob)) {
    throw new Error('No file provided. Use form key: file')
  }

  const uploadForm = new FormData()
  uploadForm.append('file', file)

  const response = await fetch(`${BASE_URL}/client-group/excel-import`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
    body: uploadForm,
    cache: 'no-store',
  })

  if (response.status === 401) {
    redirect('/sign-in')
  }

  if (!response.ok) {
    throw new Error(`Import failed (${response.status})`)
  }

  const contentType = response.headers.get('content-type') || ''

  if (
    contentType.includes(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
  ) {
    const buffer = await response.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')

    return {
      success: false,
      message: 'Import had validation errors',
      errorReportBase64: base64,
      errorReportFilename: 'client-group-import-errors.xlsx',
    }
  }

  const result = await response.json()

  return {
    success: true,
    message: result.message,
    created: result.created,
    skipped: result.skipped,
    skippedNames: result.skippedNames,
  }
}
