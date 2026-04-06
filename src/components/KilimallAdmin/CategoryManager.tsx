import React, { useState, useRef } from 'react';
import { useCategories, Category } from '@/hooks/useCategories';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Upload, FolderTree, Loader2, Image as ImageIcon, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';

interface CategoryWithParent extends Category {
  parent_id?: string | null;
}

const CategoryManager = () => {
  const { categories, loading, refetch } = useCategories();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryWithParent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use local state for form to prevent re-renders
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState<string>('none');
  const [sortOrder, setSortOrder] = useState(0);

  const resetForm = () => {
    setName('');
    setDescription('');
    setParentId('none');
    setSortOrder(0);
    setSelectedImage(null);
    setImagePreview(null);
    setEditingCategory(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const uploadImage = async (categoryId: string): Promise<string | null> => {
    if (!selectedImage) return null;

    const fileName = `${Date.now()}-${selectedImage.name}`;
    const filePath = `categories/${categoryId}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('category-images')
      .upload(filePath, selectedImage, { cacheControl: '3600', upsert: false });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from('category-images')
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const categoryData: any = {
        name,
        description: description || null,
        parent_id: parentId === 'none' ? null : parentId,
        sort_order: sortOrder,
      };

      if (editingCategory) {
        const { error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', editingCategory.id);

        if (error) throw error;

        if (selectedImage) {
          const imageUrl = await uploadImage(editingCategory.id);
          if (imageUrl) {
            await supabase
              .from('categories')
              .update({ image_url: imageUrl })
              .eq('id', editingCategory.id);
          }
        }

        toast({ title: 'Category updated successfully' });
        setIsEditOpen(false);
      } else {
        const { data, error } = await supabase
          .from('categories')
          .insert([categoryData])
          .select()
          .single();

        if (error) throw error;

        if (selectedImage && data) {
          const imageUrl = await uploadImage(data.id);
          if (imageUrl) {
            await supabase
              .from('categories')
              .update({ image_url: imageUrl })
              .eq('id', data.id);
          }
        }

        toast({ title: 'Category added successfully' });
        setIsAddOpen(false);
      }

      resetForm();
      refetch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category: CategoryWithParent) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || '');
    setParentId((category as any).parent_id || 'none');
    setSortOrder((category as any).sort_order || 0);
    setImagePreview(category.image_url || null);
    setIsEditOpen(true);
  };

  const handleDelete = async (categoryId: string) => {
    // Check if category has subcategories
    const hasSubcategories = categories?.some((c: any) => c.parent_id === categoryId);
    if (hasSubcategories) {
      toast({ 
        title: 'Cannot delete', 
        description: 'This category has subcategories. Delete them first.', 
        variant: 'destructive' 
      });
      return;
    }

    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      await supabase.from('categories').delete().eq('id', categoryId);
      toast({ title: 'Category deleted' });
      refetch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  // Organize categories into parent/child structure
  const parentCategories = categories?.filter((c: any) => !c.parent_id) || [];
  const getSubcategories = (parentId: string) => 
    categories?.filter((c: any) => c.parent_id === parentId) || [];

  const moveCategory = async (categoryId: string, direction: 'up' | 'down') => {
    const index = parentCategories.findIndex((c: any) => c.id === categoryId);
    if (index < 0) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === parentCategories.length - 1) return;

    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    const current = parentCategories[index] as any;
    const swap = parentCategories[swapIndex] as any;

    // Assign position-based sort orders
    const currentOrder = current.sort_order ?? index;
    const swapOrder = swap.sort_order ?? swapIndex;

    try {
      await Promise.all([
        supabase.from('categories').update({ sort_order: swapOrder }).eq('id', current.id),
        supabase.from('categories').update({ sort_order: currentOrder }).eq('id', swap.id),
      ]);
      refetch();
    } catch (error: any) {
      toast({ title: 'Error moving category', description: error.message, variant: 'destructive' });
    }
  };

  const reassignAllSortOrders = async () => {
    try {
      const updates = parentCategories.map((cat: any, i: number) =>
        supabase.from('categories').update({ sort_order: (i + 1) * 10 }).eq('id', cat.id)
      );
      await Promise.all(updates);
      toast({ title: 'Sort orders reassigned' });
      refetch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const CategoryForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Image Upload */}
      <div className="space-y-2">
        <Label>Category Image</Label>
        <div
          className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          {imagePreview ? (
            <img src={imagePreview} alt="Preview" className="w-24 h-24 object-cover mx-auto rounded" />
          ) : (
            <>
              <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">Click to upload image</p>
            </>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="cat-name">Category Name *</Label>
        <Input
          id="cat-name"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Smartphones"
          required
          autoComplete="off"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cat-desc">Description</Label>
        <Textarea
          id="cat-desc"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Category description..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label>Parent Category (leave empty for main category)</Label>
        <Select value={parentId} onValueChange={setParentId}>
          <SelectTrigger>
            <SelectValue placeholder="None (Main Category)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None (Main Category)</SelectItem>
            {parentCategories
              .filter((c: any) => c.id !== editingCategory?.id)
              .map((cat: any) => (
                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="cat-sort">Sort Order (lower = first)</Label>
        <Input
          id="cat-sort"
          type="number"
          value={sortOrder}
          onChange={e => setSortOrder(Number(e.target.value))}
          placeholder="0"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            resetForm();
            setIsAddOpen(false);
            setIsEditOpen(false);
          }}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          {editingCategory ? 'Update Category' : 'Add Category'}
        </Button>
      </div>
    </form>
  );

  if (loading) {
    return <div className="text-center py-8">Loading categories...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FolderTree className="w-6 h-6" />
            Category Manager
          </h1>
          <p className="text-muted-foreground">Manage categories and subcategories. Use ↑↓ arrows to reorder.</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={reassignAllSortOrders}>
            Re-number Order
          </Button>
          <Dialog open={isAddOpen} onOpenChange={(open) => { 
            setIsAddOpen(open); 
            if (!open) resetForm(); 
          }}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
              </DialogHeader>
              <CategoryForm />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={(open) => { 
        setIsEditOpen(open); 
        if (!open) resetForm(); 
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          <CategoryForm />
        </DialogContent>
      </Dialog>

      {/* Categories List */}
      <Card>
        <CardHeader>
          <CardTitle>Categories ({categories?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {parentCategories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FolderTree className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No categories yet. Add your first category!</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Subcategories</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parentCategories.map((category: CategoryWithParent, idx: number) => {
                  const subcats = getSubcategories(category.id);
                  return (
                    <React.Fragment key={category.id}>
                      <TableRow>
                        <TableCell className="text-muted-foreground text-xs">{idx + 1}</TableCell>
                        <TableCell>
                          {category.image_url ? (
                            <img src={category.image_url} alt={category.name} className="w-12 h-12 object-cover rounded" />
                          ) : (
                            <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                              <ImageIcon className="w-5 h-5 text-muted-foreground" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{category.name}</div>
                          {category.description && (
                            <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                              {category.description}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{subcats.length} subcategories</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === 0}
                              onClick={() => moveCategory(category.id, 'up')}
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              disabled={idx === parentCategories.length - 1}
                              onClick={() => moveCategory(category.id, 'down')}
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(category)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDelete(category.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      {/* Subcategories */}
                      {subcats.map((subcat: CategoryWithParent) => (
                        <TableRow key={subcat.id} className="bg-muted/30">
                          <TableCell>
                            <div className="flex items-center gap-2 pl-4">
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                              {subcat.image_url ? (
                                <img src={subcat.image_url} alt={subcat.name} className="w-10 h-10 object-cover rounded" />
                              ) : (
                                <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
                                  <ImageIcon className="w-4 h-4 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{subcat.name}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">Subcategory</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleEdit(subcat)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleDelete(subcat.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoryManager;