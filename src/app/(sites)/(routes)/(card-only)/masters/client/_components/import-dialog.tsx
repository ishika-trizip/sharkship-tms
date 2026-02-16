"use client"

import { useState, useRef } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { downloadClientTemplate } from "@/actions/client/download-client-template"
import { importClientExcel } from "@/actions/client/import-client-excel"
import { Download, Upload, FileSpreadsheet, Loader2, AlertTriangle, CheckCircle2 } from "lucide-react"
import { downloadBase64File } from "@/util/download-file"

type ImportDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

type ImportSummary = {
  created: number
  skipped: number
  skippedNames?: string[]
  skippedReasons?: string[]
} | null

const EXCEL_MIME_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
]

export function ImportDialog({
  open,
  onOpenChange,
  onSuccess,
}: ImportDialogProps) {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [summary, setSummary] = useState<ImportSummary>(null)

  const downloadTemplateMutation = useMutation({
    mutationFn: downloadClientTemplate,
    onSuccess: (result) => {
      if (result.success && result.data && result.filename) {
        downloadBase64File(
          result.data,
          result.filename,
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        toast.success("Template downloaded")
      } else {
        toast.error(result.message || "Failed to download template")
      }
    },
    onError: () => toast.error("Failed to download template"),
  })

  const importMutation = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData()
      formData.append("file", file)
      return importClientExcel(formData)
    },
    onSuccess: (result) => {
      if (result.success) {
        setSummary({
          created: result.created ?? 0,
          skipped: result.skipped ?? 0,
          skippedNames: result.skippedNames,
          skippedReasons: result.skippedReasons,
        })
        queryClient.invalidateQueries({ queryKey: ["clients"] })
        onSuccess?.()
      } else {
        toast.error(result.message || "Import failed")

        if (result.errorReportBase64 && result.errorReportFilename) {
          downloadBase64File(
            result.errorReportBase64,
            result.errorReportFilename,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          )
          toast.info("Error report downloaded")
        }
      }
    },
    onError: (error: unknown) => {
      if (error instanceof Error && error.message?.includes("NEXT_REDIRECT")) return
      toast.error("Import failed")
    },
  })

  const handleFileChange = (file: File | null) => {
    if (!file) return
    if (!EXCEL_MIME_TYPES.includes(file.type)) {
      toast.error("Invalid file type. Please upload an Excel file.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be under 5MB")
      return
    }
    setSelectedFile(file)
  }

  const handleImport = () => {
    if (!selectedFile || importMutation.isPending) return
    importMutation.mutate(selectedFile)
  }

  const handleClose = () => {
    if (importMutation.isPending) return
    setSummary(null)
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
    onOpenChange(false)
  }

  const isDownloading = downloadTemplateMutation.isPending
  const isImporting = importMutation.isPending

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Import Clients</DialogTitle>
          <DialogDescription>
            Download the template, fill in your data, then upload the file here.
          </DialogDescription>
        </DialogHeader>

        {!summary ? (
          <div className="space-y-4 py-2">
            <Button
              variant="outline"
              onClick={() => downloadTemplateMutation.mutate()}
              disabled={isDownloading}
              className="w-full justify-start"
            >
              {isDownloading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              <Download className="mr-2 h-4 w-4" />
              Download Template
            </Button>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                handleFileChange(e.dataTransfer.files?.[0] ?? null)
              }}
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed rounded-md p-4 text-center cursor-pointer"
            >
              <FileSpreadsheet className="mx-auto mb-2 h-6 w-6" />
              {selectedFile
                ? selectedFile.name
                : "Drag & drop Excel file here or click to browse"}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) =>
                handleFileChange(e.target.files?.[0] ?? null)
              }
            />

            <DialogFooter>
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isImporting}
              >
                Cancel
              </Button>

              <Button
                onClick={handleImport}
                disabled={!selectedFile || isImporting}
              >
                {isImporting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                <Upload className="mr-2 h-4 w-4" />
                Import
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="rounded-md border p-4 bg-muted/30">
              <h3 className="font-semibold text-lg mb-3">
                Import Completed
              </h3>

              <div className="space-y-2 text-sm">
                <div className="flex items-center text-green-600">
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Created: <strong className="ml-1">{summary.created}</strong>
                </div>

                <div className="flex items-center text-yellow-600">
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Skipped: <strong className="ml-1">{summary.skipped}</strong>
                </div>
              </div>
            </div>

            {summary.skippedNames && summary.skippedNames.length > 0 && (
              <details className="border rounded-md p-3 text-sm" open>
                <summary className="cursor-pointer font-medium">
                  View Skipped Names &amp; Reasons
                </summary>

                <div className="mt-2 max-h-48 overflow-auto space-y-2">
                  {summary.skippedNames.map((name, i) => (
                    <div key={i} className="text-muted-foreground border-b border-border/50 pb-2 last:border-0 last:pb-0">
                      <div className="font-medium text-foreground">{name}</div>
                      {summary.skippedReasons?.[i] && (
                        <div className="text-xs mt-0.5 text-amber-600 dark:text-amber-500">
                          {summary.skippedReasons[i]}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </details>
            )}

            <DialogFooter>
              <Button onClick={handleClose}>
                Done
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
