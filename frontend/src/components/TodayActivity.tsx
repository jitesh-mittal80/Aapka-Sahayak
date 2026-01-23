import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StatusBadge from './StatusBadge';
import { FileText, CheckCircle, Phone } from 'lucide-react';
import api from "@/lib/api";

const TodayActivity = () => {
  // // Filter today's data (using mock data - in real app would filter by actual date)
  // const todayComplaints = mockComplaints.filter(c => c.status === 'Pending' || c.status === 'In Progress'); 
  // const resolvedToday = mockComplaints.filter(c => c.status === 'Verified');
  // const todayCallLogs = mockCallLogs.slice(0, 3);
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    api
      .get("/api/admin/today-activity")
      .then(res => setData(res.data))
      .catch(err => console.error("Today activity error", err));
  }, []);

  return (
    <div className="space-y-6">
              {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-sm border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-status-pending-background">
                <FileText className="h-6 w-6 text-status-pending" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">New Complaints</p>
                <p className="text-3xl font-bold text-foreground">{data?.summary.newComplaints ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-status-verified-background">
                <CheckCircle className="h-6 w-6 text-status-verified" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Resolved Today</p>
                <p className="text-3xl font-bold text-foreground">{data?.summary.resolvedToday ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Calls Made</p>
                <p className="text-3xl font-bold text-foreground">{data?.summary.callsMade ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* New Complaints Today */}
      <Card className="shadow-sm border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5 text-status-pending" />
            New Complaints Registered Today
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Complaint ID</TableHead>
                  <TableHead className="font-semibold">Type</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Phone Number</TableHead>
                  <TableHead className="font-semibold">Created Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.summary.newComplaints ?? 0 > 0 ? (
                  data?.summary.newComplaints.map((complaint) => (
                    <TableRow key={complaint.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{complaint.id}</TableCell>
                      <TableCell>{complaint.type}</TableCell>
                      <TableCell><StatusBadge status={complaint.status} /></TableCell>
                      <TableCell className="font-mono text-sm">{complaint.phoneNumber}</TableCell>
                      <TableCell className="text-muted-foreground">{complaint.createdTime}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No new complaints registered today
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Resolved Complaints Today */}
      <Card className="shadow-sm border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-status-verified" />
            Complaints Resolved Today
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Complaint ID</TableHead>
                  <TableHead className="font-semibold">Type</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Phone Number</TableHead>
                  <TableHead className="font-semibold">Resolved Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.summary.resolvedToday ?? 0 > 0 ? (
                  data?.summary.resolvedToday.map((complaint) => (
                    <TableRow key={complaint.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{complaint.id}</TableCell>
                      <TableCell>{complaint.type}</TableCell>
                      <TableCell><StatusBadge status={complaint.status} /></TableCell>
                      <TableCell className="font-mono text-sm">{complaint.phoneNumber}</TableCell>
                      <TableCell className="text-muted-foreground">{complaint.createdTime}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No complaints resolved today
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Today's Call Logs */}
      <Card className="shadow-sm border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Phone className="h-5 w-5 text-primary" />
            Today's Call Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Call SID</TableHead>
                  <TableHead className="font-semibold">Complaint ID</TableHead>
                  <TableHead className="font-semibold">Direction</TableHead>
                  <TableHead className="font-semibold">Created At</TableHead>
                  <TableHead className="font-semibold">AI Decision</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.summary.callsMade ?? 0 > 0 ? (
                  data?.summary.callsMade.map((log) => (
                    <TableRow key={log.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium font-mono text-sm">{log.callSid}</TableCell>
                      <TableCell>{log.complaintId}</TableCell>
                      <TableCell className="capitalize">{log.direction}</TableCell>
                      <TableCell className="text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          log.aiDecision === 'yes' 
                            ? 'bg-status-verified-background text-status-verified' 
                            : log.aiDecision === 'no'
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-status-pending-background text-status-pending'
                        }`}>
                          {log.aiDecision ? (log.aiDecision === 'yes' ? 'Verified' : 'Rejected') : 'Pending'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No calls made today
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TodayActivity;