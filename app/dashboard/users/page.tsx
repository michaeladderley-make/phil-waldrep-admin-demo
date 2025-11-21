"use client"

import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Users } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Checkbox } from "@/components/ui/checkbox"

const formSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  role: z.enum(["Primary", "Guest"], {
    required_error: "Role is required",
  }),
  insurance: z.boolean().default(false),
})

type Guest = z.infer<typeof formSchema> & {
  id: string
  createdOn: string
  status: "Reserved"
}

const formatPhoneNumber = (value: string) => {
  const phoneNumber = value.replace(/\D/g, "")
  if (phoneNumber.length < 4) return phoneNumber
  if (phoneNumber.length < 7) {
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`
  }
  return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(
    6,
    10
  )}`
}

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [open, setOpen] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null)

  // Load guests from localStorage on mount
  useEffect(() => {
    const savedGuests = localStorage.getItem("guests")
    if (savedGuests) {
      try {
        const parsedGuests = JSON.parse(savedGuests)
        // Backfill missing fields for existing data
        const migratedGuests = parsedGuests.map((guest: any, index: number) => ({
          ...guest,
          id: guest.id || (index + 1).toString().padStart(7, "0"),
          createdOn: guest.createdOn || new Date().toISOString(),
          role: guest.role || "Primary",
          insurance: guest.insurance ?? false,
          status: guest.status || "Reserved"
        }))
        setGuests(migratedGuests)
      } catch (error) {
        console.error("Failed to parse guests from localStorage:", error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save guests to localStorage whenever the list changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("guests", JSON.stringify(guests))
    }
  }, [guests, isLoaded])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      role: "Primary",
      insurance: false,
    },
  })

  // Reset form when dialog opens/closes or editing guest changes
  useEffect(() => {
    if (open) {
      if (editingGuest) {
        form.reset({
          firstName: editingGuest.firstName,
          lastName: editingGuest.lastName,
          email: editingGuest.email,
          phone: editingGuest.phone,
          role: editingGuest.role,
          insurance: editingGuest.insurance,
        })
      } else {
        form.reset({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          role: "Primary",
          insurance: false,
        })
      }
    }
  }, [open, editingGuest, form])

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (editingGuest) {
      // Update existing guest
      const updatedGuests = guests.map((g) => 
        g.id === editingGuest.id ? { ...g, ...values } : g
      )
      setGuests(updatedGuests)
      toast.success("Guest updated successfully")
    } else {
      // Create new guest
      // Generate ID: 0000001, 0000002, etc.
      // Find the max current ID to increment
      let nextIdNum = 1
      if (guests.length > 0) {
        const maxId = guests.reduce((max, guest) => {
          const idNum = parseInt(guest.id, 10)
          return idNum > max ? idNum : max
        }, 0)
        nextIdNum = maxId + 1
      }
      const id = nextIdNum.toString().padStart(7, "0")
      
      const newGuest: Guest = {
        ...values,
        id,
        createdOn: new Date().toISOString(),
        status: "Reserved",
      }
      setGuests([...guests, newGuest])
      toast.success("Guest added successfully")
    }
    
    setOpen(false)
    setEditingGuest(null)
  }

  const handleEditClick = (guest: Guest) => {
    setEditingGuest(guest)
    setOpen(true)
  }

  const handleCreateClick = () => {
    setEditingGuest(null)
    setOpen(true)
  }

  if (!isLoaded) {
    return null
  }

  return (
    <div className="flex h-full flex-col p-[28px]">
      <div className="flex items-center justify-between mb-[28px]">
        <div className="flex flex-col gap-[4px]">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090b]">Guests</h2>
          <p className="text-[14px] text-muted-foreground">
            Manage your guests and their contact information.
          </p>
        </div>
        <Dialog open={open} onOpenChange={(isOpen) => {
          setOpen(isOpen)
          if (!isOpen) setEditingGuest(null)
        }}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={handleCreateClick}>
              Create Guest
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingGuest ? "Edit Guest" : "Add New Guest"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                            <Input placeholder="John" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                            <Input placeholder="Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="john.doe@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="(555) 555-5555" 
                          {...field} 
                          onChange={(e) => {
                            const formatted = formatPhoneNumber(e.target.value)
                            field.onChange(formatted)
                          }}
                          value={field.value}
                          maxLength={14}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Primary">Primary</SelectItem>
                          <SelectItem value="Guest">Guest</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="insurance"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                          Insurance
                        </FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">{editingGuest ? "Save Changes" : "Add Guest"}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="flex-1">
        {guests.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-md border border-dashed p-8 text-center animate-in fade-in-50">
            <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <Users className="h-10 w-10" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">No guests added</h3>
              <p className="mb-4 mt-2 text-sm text-muted-foreground">
                You haven't added any guests yet. Click the button above to add your first guest.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table className="text-[12px]">
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>First Name</TableHead>
                  <TableHead>Last Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Created On</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Insurance</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {guests.map((guest, index) => (
                  <TableRow 
                    key={index} 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleEditClick(guest)}
                  >
                    <TableCell>{guest.id}</TableCell>
                    <TableCell className="font-medium">{guest.firstName}</TableCell>
                    <TableCell>{guest.lastName}</TableCell>
                    <TableCell>{guest.email}</TableCell>
                    <TableCell>{formatPhoneNumber(guest.phone)}</TableCell>
                    <TableCell>{guest.createdOn ? format(new Date(guest.createdOn), "MMM d, yyyy") : "N/A"}</TableCell>
                    <TableCell>{guest.role}</TableCell>
                    <TableCell>{guest.insurance ? "Yes" : "No"}</TableCell>
                    <TableCell>{guest.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  )
}
