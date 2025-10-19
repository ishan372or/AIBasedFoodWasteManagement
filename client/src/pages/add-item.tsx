import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Upload, Plus, Camera, Sparkles } from "lucide-react";
import { insertInventoryItemSchema, FOOD_CATEGORIES, type InsertInventoryItem, type OCRResult } from "@shared/schema";
import { calculateShelfLife, getCategoryIconComponent, capitalize } from "@/lib/utils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { addDays, format } from "date-fns";

export default function AddItem() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [ocrResults, setOcrResults] = useState<OCRResult | null>(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);

  const form = useForm<InsertInventoryItem>({
    resolver: zodResolver(insertInventoryItemSchema),
    defaultValues: {
      name: "",
      quantity: 1,
      category: "other",
      purchaseDate: new Date(),
      expiryDate: addDays(new Date(), 14),
      notes: "",
    },
  });

  const addItemMutation = useMutation({
    mutationFn: async (data: InsertInventoryItem) => {
      await apiRequest("POST", "/api/inventory", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Item added successfully",
        description: "Your item has been added to the inventory.",
      });
      setLocation("/inventory");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch("/api/ocr/process", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("OCR processing failed");
      return response.json() as Promise<OCRResult>;
    },
    onSuccess: (data) => {
      setOcrResults(data);
      setIsProcessingOCR(false);
      toast({
        title: "Image processed",
        description: `Found ${data.items.length} item(s) with ${Math.round(data.confidence * 100)}% confidence.`,
      });
    },
    onError: () => {
      setIsProcessingOCR(false);
      toast({
        title: "Processing failed",
        description: "Could not process the image. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedImage(file);
      setIsProcessingOCR(true);
      uploadImageMutation.mutate(file);
    }
  };

  const handleCategoryChange = (category: string) => {
    form.setValue("category", category);
    const shelfLife = calculateShelfLife(category as any);
    const purchaseDate = form.getValues("purchaseDate");
    const newExpiryDate = addDays(new Date(purchaseDate), shelfLife);
    form.setValue("expiryDate", newExpiryDate);
  };

  const handleOCRItemAdd = async (ocrItem: OCRResult["items"][0]) => {
    const purchaseDate = new Date();
    const shelfLife = calculateShelfLife(ocrItem.category);
    const expiryDate = addDays(purchaseDate, shelfLife);

    await addItemMutation.mutateAsync({
      name: ocrItem.name,
      quantity: ocrItem.quantity,
      category: ocrItem.category,
      purchaseDate,
      expiryDate,
    });
  };

  const onSubmit = (data: InsertInventoryItem) => {
    addItemMutation.mutate(data);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Add Items</h1>
        <p className="text-muted-foreground">Add items manually or scan a receipt</p>
      </div>

      <Tabs defaultValue="manual" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual" data-testid="tab-manual">
            <Plus className="h-4 w-4 mr-2" />
            Manual Entry
          </TabsTrigger>
          <TabsTrigger value="scan" data-testid="tab-scan">
            <Camera className="h-4 w-4 mr-2" />
            Scan Receipt
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Add Item Manually</CardTitle>
              <CardDescription>Enter item details to add to your inventory</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Item Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Fresh Milk" {...field} data-testid="input-item-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-quantity"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={handleCategoryChange}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {FOOD_CATEGORIES.map((cat) => {
                                const IconComponent = getCategoryIconComponent(cat);
                                return (
                                  <SelectItem key={cat} value={cat}>
                                    <div className="flex items-center gap-2">
                                      <IconComponent className="h-4 w-4" />
                                      <span>{capitalize(cat)}</span>
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="purchaseDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Purchase Date</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              value={field.value ? format(new Date(field.value), "yyyy-MM-dd") : ""}
                              onChange={(e) => field.onChange(new Date(e.target.value))}
                              data-testid="input-purchase-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="expiryDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expiry Date</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              value={field.value ? format(new Date(field.value), "yyyy-MM-dd") : ""}
                              onChange={(e) => field.onChange(new Date(e.target.value))}
                              data-testid="input-expiry-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Any additional notes..."
                            {...field}
                            value={field.value || ""}
                            data-testid="input-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLocation("/inventory")}
                      className="flex-1"
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={addItemMutation.isPending}
                      data-testid="button-add-item"
                    >
                      {addItemMutation.isPending ? "Adding..." : "Add Item"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scan" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Scan Receipt or Product</CardTitle>
              <CardDescription>Upload an image to automatically detect items</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed border-border rounded-lg p-12 text-center hover-elevate">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  data-testid="input-image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-4">
                    {uploadedImage ? (
                      <Camera className="h-12 w-12 text-primary" />
                    ) : (
                      <Upload className="h-12 w-12 text-muted-foreground" />
                    )}
                    <div>
                      <p className="font-medium mb-1">
                        {uploadedImage ? "Image uploaded" : "Click to upload image"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {uploadedImage ? uploadedImage.name : "PNG, JPG up to 10MB"}
                      </p>
                    </div>
                  </div>
                </label>
              </div>

              {isProcessingOCR && (
                <div className="text-center space-y-4 py-8">
                  <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                  <div>
                    <p className="font-medium flex items-center justify-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      Processing image with AI...
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Detecting items and calculating expiry dates
                    </p>
                  </div>
                </div>
              )}

              {ocrResults && ocrResults.items.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Detected Items</h3>
                    <span className="text-sm text-muted-foreground">
                      {Math.round(ocrResults.confidence * 100)}% confidence
                    </span>
                  </div>
                  <div className="space-y-3">
                    {ocrResults.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-accent rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
                            {(() => {
                              const IconComponent = getCategoryIconComponent(item.category);
                              return <IconComponent className="h-5 w-5 text-primary" />;
                            })()}
                          </div>
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {capitalize(item.category)} • Qty: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleOCRItemAdd(item)}
                          disabled={addItemMutation.isPending}
                          data-testid={`button-add-ocr-item-${index}`}
                        >
                          Add
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {ocrResults && ocrResults.items.length === 0 && (
                <div className="text-center py-8 space-y-2">
                  <p className="font-medium">No items detected</p>
                  <p className="text-sm text-muted-foreground">
                    Try uploading a clearer image or add items manually
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
