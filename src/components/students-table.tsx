import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { httpClient } from "@/main";
import { useQuery } from "@tanstack/react-query";

interface Student {
  id: number;
  name: string;
  phoneNumber: string;
  cpf: string;
  course: string;
  concluded_date: string;
  created_at: string;
  updated_at: string;
}

interface StudentsResponse {
  data: Student[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

const fetchStudents = async (): Promise<StudentsResponse> => {
  const response = await httpClient(`/certified-students`);

  if (response.status !== 200) {
    const errorBody = response.data;
    throw new Error(
      errorBody.message ||
        `Failed to fetch students. Status: ${response.status}`
    );
  }

  return response.data;
};

export function StudentsTable() {
  const { data, isLoading, isError, error } = useQuery<StudentsResponse, Error>(
    {
      queryKey: ["certifiedStudents"],
      queryFn: fetchStudents,
    }
  );

  const students = data?.data || [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCPF = (cpf: string) => {
    // Format CPF as XXX.XXX.XXX-XX
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  };

  const formatPhone = (phone: string) => {
    // Format phone as (XX) XXXXX-XXXX
    return phone.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  };

  if (isLoading) {
    return (
      <Card>
        <div className="p-6 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-12 flex-1" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{isError}</AlertDescription>
      </Alert>
    );
  }

  if (students.length === 0) {
    return (
      <Card>
        <div className="p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <AlertCircle className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No students found
          </h3>
          <p className="text-sm text-muted-foreground">
            Upload a CSV file to add student records
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold">Name</TableHead>
              <TableHead className="font-semibold">Phone</TableHead>
              <TableHead className="font-semibold">CPF</TableHead>
              <TableHead className="font-semibold">Course</TableHead>
              <TableHead className="font-semibold">Concluded</TableHead>
              <TableHead className="font-semibold">Created</TableHead>
              <TableHead className="font-semibold">Last Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">{student.name}</TableCell>
                <TableCell className="font-mono text-sm">
                  {formatPhone(student.phoneNumber)}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {formatCPF(student.cpf)}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="font-normal">
                    {student.course}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">
                  {formatDate(student.concluded_date)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDateTime(student.created_at)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDateTime(student.updated_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
