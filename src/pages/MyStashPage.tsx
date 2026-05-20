import { useEffect, useState } from "react"
import api from "@/lib/axios"
import Navbar from "@/components/Navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import toast from "react-hot-toast" // 
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

interface StashItem {
  id: number
  notes: string
  priority: number
  tool: {
    id: number
    name: string
    category: string
    description: string
    imageUrl: string
  }
}

export default function MyStashPage() {
  const [stash, setStash] = useState<StashItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editItem, setEditItem] = useState<StashItem | null>(null)
  const [notes, setNotes] = useState("")
  const [priority, setPriority] = useState(1)
  const [saving, setSaving] = useState(false)

  const fetchStash = () => {
    api.get("/stash")
      .then((res) => setStash(res.data))
      .catch((err) => console.log("Fetch stash error:", err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchStash()
  }, [])

  const openEdit = (item: StashItem) => {
    setEditItem(item)
    setNotes(item.notes)
    setPriority(item.priority)
  }

  const handleUpdate = async () => {
    if (!editItem) return
    try {
      setSaving(true)
      await api.patch(`/stash/${editItem.id}`, { notes, priority })
      setStash((prev) => prev.map((s) => s.id === editItem.id ? { ...s, notes, priority } : s))
      setEditItem(null)
      toast.success(`${editItem.tool.name} berhasil diupdate!`) // 
    } catch (err) {
      console.log("Update stash error:", err)
      toast.error("Gagal menyimpan perubahan") // 
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, toolName: string) => {
    try {
      await api.delete(`/stash/${id}`)
      setStash((prev) => prev.filter((s) => s.id !== id))
      toast.success(`${toolName} dihapus dari stash`) // 
    } catch (err) {
      console.log("Delete stash error:", err)
      toast.error("Gagal menghapus tool") // 
    }
  }

  const priorityBadge = (p: number) => {
    if (p >= 4) return "destructive"
    if (p >= 2) return "default"
    return "secondary"
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-6">My Stash</h1>
        {loading ? (
          <p className="text-gray-500">Loading your stash...</p>
        ) : stash.length === 0 ? (
          <p className="text-gray-500">Your stash is empty. Go add some tools!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stash.map((item) => (
              <Card key={item.id} className="flex flex-col">
                {item.tool.imageUrl && (
                  <img src={item.tool.imageUrl} alt={item.tool.name} className="w-full h-36 object-cover rounded-t-lg" />
                )}
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{item.tool.name}</CardTitle>
                    <Badge variant={priorityBadge(item.priority)}>P{item.priority}</Badge>
                  </div>
                  <CardDescription>{item.tool.category}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Notes: </span>
                    {item.notes || <span className="italic text-gray-400">No notes yet</span>}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(item)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="destructive" className="flex-1" onClick={() => handleDelete(item.id, item.tool.name)}>
                      Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Stash — {editItem?.tool.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="notes">Notes</Label>
              <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add notes about this tool..." />
            </div>
            <div className="space-y-1">
              <Label htmlFor="priority">Priority (1–5)</Label>
              <Input id="priority" type="number" min={1} max={5} value={priority} onChange={(e) => setPriority(Number(e.target.value))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditItem(null)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}