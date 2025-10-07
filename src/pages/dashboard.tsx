import { useState } from "react";
import { CsvUploadZone } from "@/components/csv-upload-zone";
import { StudentsTable } from "@/components/students-table";
import { FileText, Users } from "lucide-react";
import Navbar from "@/components/navbar";

export function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 text-balance">
            Certificate Issuance Dashboard
          </h1>
          <p className="text-muted-foreground text-balance">
            Upload CSV files to issue certificates and manage student records
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">
              Upload CSV File
            </h2>
          </div>
          <CsvUploadZone onUploadSuccess={handleUploadSuccess} />
        </div>

        <div className="relative my-12">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-background px-4 text-sm text-muted-foreground">
              Student Records
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-5 w-5 text-accent" />
            <h2 className="text-xl font-semibold text-foreground">
              Registered Students
            </h2>
          </div>
          <StudentsTable key={refreshKey} />
        </div>
      </div>
    </div>
  );
}
