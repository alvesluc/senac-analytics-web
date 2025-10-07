import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, FileText, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"

type UploadState = "idle" | "uploading" | "success" | "error"

interface CsvUploadZoneProps {
  onUploadSuccess?: () => void
}

export function CsvUploadZone({ onUploadSuccess }: CsvUploadZoneProps) {
  const [uploadState, setUploadState] = useState<UploadState>("idle")
  const [message, setMessage] = useState<string>("")
  const [fileName, setFileName] = useState<string>("")

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]

      if (!file) return

      // Validate file type
      if (!file.name.endsWith(".csv")) {
        setUploadState("error")
        setMessage("Please upload a CSV file")
        return
      }

      setFileName(file.name)
      setUploadState("uploading")
      setMessage("Uploading CSV file...")

      try {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/issue-certificates/", {
          method: "POST",
          body: formData,
        })

        const data = await response.json()

        if (response.ok) {
          setUploadState("success")
          setMessage(data.message || "CSV file uploaded successfully!")
          onUploadSuccess?.()

          // Reset to idle after 5 seconds
          setTimeout(() => {
            setUploadState("idle")
            setMessage("")
            setFileName("")
          }, 5000)
        } else {
          setUploadState("error")
          setMessage(data.error || "Failed to upload CSV file")
        }
      } catch (error) {
        setUploadState("error")
        setMessage("An error occurred while uploading the file")
        console.error("[v0] Upload error:", error)
      }
    },
    [onUploadSuccess],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
    },
    maxFiles: 1,
    disabled: uploadState === "uploading",
  })

  return (
    <div className="space-y-4">
      <Card
        {...getRootProps()}
        className={`
          relative overflow-hidden transition-all duration-200 cursor-pointer
          ${isDragActive ? "border-primary bg-primary/5 scale-[1.02]" : "border-border hover:border-primary/50"}
          ${uploadState === "uploading" ? "cursor-not-allowed opacity-75" : ""}
          ${uploadState === "success" ? "border-accent bg-accent/5" : ""}
          ${uploadState === "error" ? "border-destructive bg-destructive/5" : ""}
        `}
      >
        <input {...getInputProps()} />

        <div className="p-2 flex flex-col items-center justify-center text-center">
          {/* Icon */}
          <div className="mb-4">
            {uploadState === "idle" && (
              <div className={`p-4 rounded-full ${isDragActive ? "bg-primary/10" : "bg-muted"}`}>
                <Upload className={`h-8 w-8 ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
              </div>
            )}
            {uploadState === "uploading" && (
              <div className="p-4 rounded-full bg-primary/10">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              </div>
            )}
            {uploadState === "success" && (
              <div className="p-4 rounded-full bg-accent/10">
                <CheckCircle2 className="h-8 w-8 text-accent" />
              </div>
            )}
            {uploadState === "error" && (
              <div className="p-4 rounded-full bg-destructive/10">
                <XCircle className="h-8 w-8 text-destructive" />
              </div>
            )}
          </div>

          {/* Text */}
          <div className="space-y-2">
            {uploadState === "idle" && (
              <>
                <p className="text-lg font-medium text-foreground">
                  {isDragActive ? "Drop CSV file here" : "Drag & drop CSV file here"}
                </p>
                <p className="text-sm text-muted-foreground">or click to browse files</p>
                <div className="flex items-center gap-2 justify-center mt-4">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Accepts .csv files only</span>
                </div>
              </>
            )}
            {uploadState === "uploading" && (
              <>
                <p className="text-lg font-medium text-foreground">Uploading...</p>
                <p className="text-sm text-muted-foreground">{fileName}</p>
              </>
            )}
            {uploadState === "success" && (
              <>
                <p className="text-lg font-medium text-accent">Upload Successful!</p>
                <p className="text-sm text-muted-foreground">{fileName}</p>
              </>
            )}
            {uploadState === "error" && (
              <>
                <p className="text-lg font-medium text-destructive">Upload Failed</p>
                <p className="text-sm text-muted-foreground">{fileName}</p>
              </>
            )}
          </div>

          {/* Button for non-drag interaction */}
          {uploadState === "idle" && !isDragActive && (
            <Button className="mt-6 bg-transparent" variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Select CSV File
            </Button>
          )}
        </div>
      </Card>

      {/* Status Message */}
      {message && uploadState !== "idle" && (
        <Alert variant={uploadState === "error" ? "destructive" : "default"}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
