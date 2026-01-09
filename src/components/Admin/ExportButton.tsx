import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { exportToCSV, exportToText } from '@/utils/exportData';
import { toast } from '@/hooks/use-toast';

interface ExportButtonProps {
  data: any[];
  filename: string;
  columns: { key: string; label: string }[];
  title?: string;
}

export const ExportButton = ({ data, filename, columns, title }: ExportButtonProps) => {
  const handleCSVExport = () => {
    if (!data.length) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    
    const headers = columns.reduce((acc, c) => ({ ...acc, [c.key]: c.label }), {});
    exportToCSV(data, filename, headers);
    toast({ title: 'CSV exported successfully' });
  };

  const handleTextExport = () => {
    if (!data.length) {
      toast({ title: 'No data to export', variant: 'destructive' });
      return;
    }
    
    exportToText(title || filename, data, columns);
    toast({ title: 'Report exported successfully' });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={handleCSVExport}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleTextExport}>
          <FileText className="h-4 w-4 mr-2" />
          Export as Report
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
