import { useState } from "react";
import { Search, Bell, Plus, Home } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

const createScraperSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  targetUrls: z.string().min(1, "At least one URL is required"),
});

export default function Header() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof createScraperSchema>>({
    resolver: zodResolver(createScraperSchema),
    defaultValues: {
      name: "",
      description: "",
      targetUrls: "",
    },
  });

  const createScraperMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createScraperSchema>) => {
      const scraperData = {
        ...data,
        targetUrls: data.targetUrls.split('\n').map(url => url.trim()).filter(Boolean),
        status: 'inactive',
      };
      await apiRequest("POST", "/api/scrapers", scraperData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Scraper created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/scrapers"] });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create scraper",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof createScraperSchema>) => {
    createScraperMutation.mutate(data);
  };

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <Home className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">AdaptiveLearn</h2>
            <p className="text-slate-600">Track your progress and discover new learning opportunities</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search data, scrapers, or insights..."
              className="w-80 pl-10"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          </div>
          <Button variant="ghost" size="sm" className="relative" onClick={() => alert('You have new achievements! Check your dashboard for details.')}>
            <Bell className="h-5 w-5 text-slate-400" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
          </Button>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                New Scraper
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Scraper</DialogTitle>
                <DialogDescription>
                  Set up a new web scraper to collect data from websites.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Scraper Name</FormLabel>
                        <FormControl>
                          <Input placeholder="E.g., E-commerce Products" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Brief description of what this scraper does" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="targetUrls"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target URLs</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="https://example.com&#10;https://another-site.com&#10;(one URL per line)"
                            rows={4}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createScraperMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {createScraperMutation.isPending ? "Creating..." : "Create Scraper"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
