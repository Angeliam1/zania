import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Upload, Download, FileText, CheckCircle, XCircle, Loader2, AlertTriangle, Package } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ParsedRow {
  rowIndex: number;
  data: Record<string, string>;
  errors: string[];
  status: 'pending' | 'success' | 'error';
}

const REQUIRED_COLUMNS = ['name', 'price'];
const OPTIONAL_COLUMNS = ['sku', 'description', 'category', 'brand', 'stock_quantity', 'original_price', 'badge', 'warranty', 'weight', 'dimensions', 'tags'];
const ALL_COLUMNS = [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS];

const CSV_TEMPLATE = `name,price,sku,description,category,brand,stock_quantity,original_price,badge,warranty,weight,dimensions,tags
"Samsung Galaxy S24",89999,SGS24-BLK,"Latest Samsung flagship phone",Smartphones,Samsung,50,99999,New,"1 Year",180,"155x76x7.6mm","smartphone,samsung,5g"
"JBL Flip 6 Speaker",12500,JBL-FLIP6,"Portable Bluetooth speaker",Audio,JBL,30,15000,Sale,"6 Months",550,"178x68x72mm","speaker,bluetooth,portable"`;

const BulkProductUpload = () => {
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState<{ success: number; failed: number } | null>(null);
  const [mode, setMode] = useState<'create' | 'update'>('create');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product_upload_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Template downloaded' });
  };

  const parseCSV = (text: string): Record<string, string>[] => {
    const lines = text.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];

    const headers = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());
    return lines.slice(1).map(line => {
      const values = parseCSVLine(line);
      const row: Record<string, string> = {};
      headers.forEach((header, i) => {
        row[header] = (values[i] || '').trim();
      });
      return row;
    });
  };

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  };

  const validateRow = (data: Record<string, string>, index: number): ParsedRow => {
    const errors: string[] = [];

    if (!data.name?.trim()) errors.push('Name is required');
    if (!data.price || isNaN(Number(data.price)) || Number(data.price) <= 0) errors.push('Valid price required');
    if (data.stock_quantity && isNaN(Number(data.stock_quantity))) errors.push('Invalid stock quantity');
    if (data.original_price && isNaN(Number(data.original_price))) errors.push('Invalid original price');
    if (data.weight && isNaN(Number(data.weight))) errors.push('Invalid weight');

    if (mode === 'update' && !data.sku?.trim()) {
      errors.push('SKU required for updates (used to match products)');
    }

    return { rowIndex: index + 2, data, errors, status: 'pending' };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({ title: 'Please upload a CSV file', variant: 'destructive' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = parseCSV(text);
      const validated = rows.map((row, i) => validateRow(row, i));
      setParsedRows(validated);
      setUploadResults(null);
      toast({ title: `Parsed ${validated.length} rows`, description: `${validated.filter(r => r.errors.length === 0).length} valid, ${validated.filter(r => r.errors.length > 0).length} with errors` });
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleBulkUpload = async () => {
    const validRows = parsedRows.filter(r => r.errors.length === 0);
    if (validRows.length === 0) {
      toast({ title: 'No valid rows to upload', variant: 'destructive' });
      return;
    }

    setUploading(true);
    let success = 0;
    let failed = 0;

    for (const row of validRows) {
      try {
        const productData: any = {
          name: row.data.name.trim(),
          price: Number(row.data.price),
          is_active: true,
          in_stock: true,
        };

        if (row.data.sku) productData.sku = row.data.sku.trim();
        if (row.data.description) productData.description = row.data.description.trim();
        if (row.data.category) productData.category = row.data.category.trim();
        if (row.data.brand) productData.brand = row.data.brand.trim();
        if (row.data.stock_quantity) productData.stock_quantity = Number(row.data.stock_quantity);
        if (row.data.original_price) productData.original_price = Number(row.data.original_price);
        if (row.data.badge) productData.badge = row.data.badge.trim();
        if (row.data.warranty) productData.warranty = row.data.warranty.trim();
        if (row.data.weight) productData.weight = Number(row.data.weight);
        if (row.data.dimensions) productData.dimensions = row.data.dimensions.trim();
        if (row.data.tags) productData.tags = row.data.tags.split(',').map((t: string) => t.trim()).filter(Boolean);

        if (mode === 'update' && row.data.sku) {
          const { error } = await supabase
            .from('products')
            .update(productData)
            .eq('sku', row.data.sku.trim());
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('products')
            .insert(productData);
          if (error) throw error;
        }

        row.status = 'success';
        success++;
      } catch (err: any) {
        row.status = 'error';
        row.errors.push(err.message || 'Upload failed');
        failed++;
      }
    }

    setParsedRows([...parsedRows]);
    setUploadResults({ success, failed });
    setUploading(false);

    toast({
      title: `Upload complete`,
      description: `${success} succeeded, ${failed} failed`,
      variant: failed > 0 ? 'destructive' : 'default',
    });
  };

  const validCount = parsedRows.filter(r => r.errors.length === 0 && r.status === 'pending').length;
  const errorCount = parsedRows.filter(r => r.errors.length > 0).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Upload className="w-6 h-6 text-primary" />
          Bulk Product Upload
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Upload or update products via CSV file
        </p>
      </div>

      {/* Mode & Template */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upload Mode</CardTitle>
            <CardDescription>Choose whether to create new products or update existing ones</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={mode} onValueChange={(v) => setMode(v as 'create' | 'update')}>
              <TabsList className="w-full">
                <TabsTrigger value="create" className="flex-1">Create New</TabsTrigger>
                <TabsTrigger value="update" className="flex-1">Update by SKU</TabsTrigger>
              </TabsList>
            </Tabs>
            <p className="text-xs text-muted-foreground mt-3">
              {mode === 'create'
                ? 'New products will be added to the catalog. Required: name, price.'
                : 'Existing products matched by SKU will be updated. Required: name, price, sku.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">CSV Template</CardTitle>
            <CardDescription>Download the template, fill it in, then upload</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" onClick={downloadTemplate} className="w-full gap-2">
              <Download className="w-4 h-4" /> Download Template
            </Button>
            <div className="text-xs text-muted-foreground">
              <p><strong>Columns:</strong> {ALL_COLUMNS.join(', ')}</p>
              <p className="mt-1"><strong>Tags:</strong> comma-separated inside quotes, e.g. "phone,5g,samsung"</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* File Upload */}
      <Card>
        <CardContent className="pt-6">
          <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
            <FileText className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium mb-1">Upload CSV File</p>
            <p className="text-sm text-muted-foreground mb-4">Drag & drop or click to select</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              id="csv-upload"
            />
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
              <Upload className="w-4 h-4" /> Select CSV File
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview & Results */}
      {parsedRows.length > 0 && (
        <>
          {/* Summary */}
          <div className="flex flex-wrap gap-3 items-center">
            <Badge variant="outline" className="gap-1">
              <Package className="w-3 h-3" /> {parsedRows.length} rows
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <CheckCircle className="w-3 h-3" /> {validCount} valid
            </Badge>
            {errorCount > 0 && (
              <Badge variant="destructive" className="gap-1">
                <XCircle className="w-3 h-3" /> {errorCount} errors
              </Badge>
            )}
            {uploadResults && (
              <>
                <Badge className="gap-1 bg-green-600">
                  ✓ {uploadResults.success} uploaded
                </Badge>
                {uploadResults.failed > 0 && (
                  <Badge variant="destructive" className="gap-1">
                    ✗ {uploadResults.failed} failed
                  </Badge>
                )}
              </>
            )}
          </div>

          {errorCount > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Validation Errors</AlertTitle>
              <AlertDescription>
                {errorCount} row(s) have errors and will be skipped. Fix the CSV and re-upload to include them.
              </AlertDescription>
            </Alert>
          )}

          {/* Data Table */}
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Row</TableHead>
                      <TableHead className="w-16">Status</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Issues</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedRows.map((row, i) => (
                      <TableRow key={i} className={row.errors.length > 0 ? 'bg-destructive/5' : row.status === 'success' ? 'bg-green-50 dark:bg-green-950/20' : ''}>
                        <TableCell className="text-sm text-muted-foreground">{row.rowIndex}</TableCell>
                        <TableCell>
                          {row.status === 'success' ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : row.errors.length > 0 ? (
                            <XCircle className="w-4 h-4 text-destructive" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium max-w-[200px] truncate">{row.data.name}</TableCell>
                        <TableCell>{row.data.price}</TableCell>
                        <TableCell className="text-sm">{row.data.sku || '-'}</TableCell>
                        <TableCell className="text-sm">{row.data.category || '-'}</TableCell>
                        <TableCell className="text-sm">{row.data.stock_quantity || '-'}</TableCell>
                        <TableCell>
                          {row.errors.length > 0 && (
                            <span className="text-xs text-destructive">{row.errors.join('; ')}</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Upload Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleBulkUpload}
              disabled={uploading || validCount === 0}
              size="lg"
              className="gap-2"
            >
              {uploading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
              ) : (
                <><Upload className="w-4 h-4" /> {mode === 'create' ? 'Create' : 'Update'} {validCount} Products</>
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default BulkProductUpload;
