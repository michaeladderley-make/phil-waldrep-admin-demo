"use client"

import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { MapPin, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const formSchema = z.object({
  name: z.string().min(1, "Location name is required"),
  address1: z.string().min(1, "Address 1 is required"),
  address2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipcode: z.string().min(1, "Zipcode is required"),
  status: z.enum(["Active", "Disabled"], {
    required_error: "Status is required",
  }),
})

type Location = z.infer<typeof formSchema> & {
  id: string
  createdOn: string
}

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([])
  const [open, setOpen] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)
  const [locationToDelete, setLocationToDelete] = useState<Location | null>(null)

  // Load locations from localStorage on mount
  useEffect(() => {
    const savedLocations = localStorage.getItem("locations")
    if (savedLocations) {
      try {
        const parsedLocations = JSON.parse(savedLocations)
        // Backfill missing fields for existing data if any
        const migratedLocations = parsedLocations.map((loc: any, index: number) => ({
          ...loc,
          id: loc.id || (index + 1).toString().padStart(7, "0"),
          createdOn: loc.createdOn || new Date().toISOString(),
          status: loc.status || "Active",
          // Migrate old address field to new structure if needed
          address1: loc.address1 || loc.address || "",
          address2: loc.address2 || "",
          city: loc.city || "",
          state: loc.state || "",
          zipcode: loc.zipcode || "",
        }))
        setLocations(migratedLocations)
      } catch (error) {
        console.error("Failed to parse locations from localStorage:", error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save locations to localStorage whenever the list changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("locations", JSON.stringify(locations))
    }
  }, [locations, isLoaded])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      zipcode: "",
      status: "Active",
    },
  })

  // Reset form when dialog opens/closes or editing location changes
  useEffect(() => {
    if (open) {
      if (editingLocation) {
        form.reset({
          name: editingLocation.name,
          address1: editingLocation.address1,
          address2: editingLocation.address2 || "",
          city: editingLocation.city,
          state: editingLocation.state,
          zipcode: editingLocation.zipcode,
          status: editingLocation.status,
        })
      } else {
        form.reset({
          name: "",
          address1: "",
          address2: "",
          city: "",
          state: "",
          zipcode: "",
          status: "Active",
        })
      }
    }
  }, [open, editingLocation, form])

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (editingLocation) {
      // Update existing location
      const updatedLocations = locations.map((l) => 
        l.id === editingLocation.id ? { ...l, ...values } : l
      )
      setLocations(updatedLocations)
      toast.success("Location updated successfully")
    } else {
      // Create new location
      // Generate ID: 0000001, 0000002, etc.
      let nextIdNum = 1
      if (locations.length > 0) {
        const maxId = locations.reduce((max, loc) => {
          const idNum = parseInt(loc.id, 10)
          return idNum > max ? idNum : max
        }, 0)
        nextIdNum = maxId + 1
      }
      const id = nextIdNum.toString().padStart(7, "0")
      
      const newLocation: Location = {
        ...values,
        id,
        createdOn: new Date().toISOString(),
      }
      setLocations([...locations, newLocation])
      toast.success("Location added successfully")
    }
    
    setOpen(false)
    setEditingLocation(null)
  }

  const handleEditClick = (location: Location) => {
    setEditingLocation(location)
    setOpen(true)
  }

  const handleCreateClick = () => {
    setEditingLocation(null)
    setOpen(true)
  }

  const confirmDelete = () => {
    if (locationToDelete) {
      const updatedLocations = locations.filter((l) => l.id !== locationToDelete.id)
      setLocations(updatedLocations)
      toast.success("Location deleted successfully")
      setLocationToDelete(null)
      // Close the edit dialog if we're deleting from there
      setOpen(false)
      setEditingLocation(null)
    }
  }

  if (!isLoaded) {
    return null
  }

  return (
    <div className="flex h-full flex-col p-[28px]">
      <div className="flex items-center justify-between mb-[28px]">
        <div className="flex flex-col gap-[4px]">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090b]">Locations</h2>
          <p className="text-[14px] text-muted-foreground">
            Manage your locations and their details.
          </p>
        </div>
        <Dialog open={open} onOpenChange={(isOpen) => {
          setOpen(isOpen)
          if (!isOpen) setEditingLocation(null)
        }}>
          <DialogTrigger asChild>
            <Button className="px-3" onClick={handleCreateClick}>
              Add
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingLocation ? "Edit Location" : "Add New Location"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Downtown Branch" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address 1</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address 2 (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Suite 100" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="City" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input placeholder="State" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="zipcode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Zipcode</FormLabel>
                      <FormControl>
                        <Input placeholder="12345" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Disabled">Disabled</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-col gap-2">
                  <Button type="submit" className="w-full">{editingLocation ? "Save Changes" : "Add Location"}</Button>
                  {editingLocation && (
                    <Button 
                      type="button" 
                      variant="destructive" 
                      className="w-full"
                      onClick={() => setLocationToDelete(editingLocation)}
                    >
                      Delete Location
                    </Button>
                  )}
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="flex-1">
        {locations.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-md border border-dashed p-8 text-center animate-in fade-in-50">
            <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <MapPin className="h-10 w-10" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">No locations added</h3>
              <p className="mb-4 mt-2 text-sm text-muted-foreground">
                You haven't added any locations yet. Click the button above to add your first location.
              </p>
              <Button onClick={handleCreateClick}>
                Add Location
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table className="text-[12px]">
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Location Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Created On</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locations.map((location, index) => (
                  <TableRow 
                    key={index} 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleEditClick(location)}
                  >
                    <TableCell>{location.id}</TableCell>
                    <TableCell className="font-medium">{location.name}</TableCell>
                    <TableCell>
                      {location.address1}
                      {location.address2 ? `, ${location.address2}` : ""}
                      {location.city ? `, ${location.city}` : ""}
                      {location.state ? `, ${location.state}` : ""}
                      {location.zipcode ? ` ${location.zipcode}` : ""}
                    </TableCell>
                    <TableCell>{location.createdOn ? format(new Date(location.createdOn), "MMM d, yyyy") : "N/A"}</TableCell>
                    <TableCell>{location.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <Dialog open={!!locationToDelete} onOpenChange={(open) => !open && setLocationToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the location.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLocationToDelete(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
