
'use client';

import { useMemo } from 'react';
import ReportGenerator from '@/components/reports/report-generator';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileDown, Loader2 } from 'lucide-react';
import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import { collection, query, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';

type Report = {
  id: string;
  timestamp: { toDate: () => Date } | null;
  reportData: string;
  startDate: { toDate: () => Date } | null;
  endDate: { toDate: () => Date } | null;
  status: string;
};

export default function ReportsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const reportsQuery = useMemoFirebase(
    () =>
      user
        ? query(
            collection(firestore, `users/${user.uid}/reports`),
            orderBy('timestamp', 'desc')
          )
        : null,
    [firestore, user]
  );

  const { data: pastReports, isLoading } = useCollection<Report>(reportsQuery);

  const handleDownload = (reportData: string, reportId: string) => {
    const blob = new Blob([reportData], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${reportId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Reports & Analytics
        </h1>
        <p className="text-muted-foreground font-semibold">
          Generate and review psychological assessment reports.
        </p>
      </div>

      <ReportGenerator />

      <Card>
        <CardHeader>
          <CardTitle>Past Reports</CardTitle>
          <CardDescription>Access previously generated reports.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report ID</TableHead>
                <TableHead>Date Generated</TableHead>
                <TableHead>Report Period</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : pastReports && pastReports.length > 0 ? (
                pastReports.map(report => (
                  <TableRow key={report.id}>
                    <TableCell className="font-mono text-xs">
                      {report.id.substring(0, 8)}...
                    </TableCell>
                    <TableCell>
                      {report.timestamp
                        ? format(report.timestamp.toDate(), 'yyyy-MM-dd HH:mm')
                        : 'Pending...'}
                    </TableCell>
                    <TableCell>
                      {report.startDate && report.endDate ? (
                        <>
                          {format(report.startDate.toDate(), 'MMM d')} -{' '}
                          {format(report.endDate.toDate(), 'MMM d, yyyy')}
                        </>
                      ) : (
                        'Pending...'
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={report.timestamp ? 'secondary' : 'outline'}>
                        {report.timestamp ? report.status : 'Saving...'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(report.reportData, report.id)}
                        disabled={!report.timestamp}
                      >
                        <FileDown className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No reports found. Generate a new report to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
