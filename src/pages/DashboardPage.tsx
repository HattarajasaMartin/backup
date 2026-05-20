import { useEffect, useState } from "react"
import api from "@/lib/axios"
import Navbar from "@/components/Navbar"
import { Button } from "@/components/ui/button"
import toast from "react-hot-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Tool {
  id: number
  name: string
  category: string
  description: string
  imageUrl: string
}

export default function DashboardPage() {
  const [tools, setTools] = useState<Tool[]>([])
  const [stashedIds, setStashedIds] = useState<number[]>([]) // o 
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState<number | null>(null)

  useEffect(() => {
    // fetch tools
    api.get("/tools")
      .then((res) => setTools(res.data))
      .catch((err) => console.log("Fetch tools error:", err))
      .finally(() => setLoading(false))

    //  o
    api.get("/stash")
      .then((res) => {
        const ids = res.data.map((item: any) => item.tool.id)
        setStashedIds(ids)
      })
      .catch((err) => console.log("Fetch stash ids error:", err))
  }, [])

  const addToStash = async (tool: Tool) => {
    
    if (stashedIds.includes(tool.id)) {
      toast.error(`${tool.name} sudah ada di stash!`)
      return
    }

   try {
      setAdding(tool.id)
      await api.post(`/stash/${tool.id}`)
      setStashedIds((prev) => [...prev, tool.id]) // o update stashedIds
      toast.success(`${tool.name} ditambahkan ke stash!`)
    } catch (err: any) {
      const msg = err.response?.data?.message|| "Gagal menambahkan tool"
      toast.error(msg)
    } finally {
      setAdding(null)
    }
    
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-6">Developer Tools Catalog</h1>
        {loading ? (
          <p className="text-gray-500">Loading tools...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => {
              const isStashed = stashedIds.includes(tool.id) 

              return (
                <Card key={tool.id} className="flex flex-col">
                  {tool.imageUrl && (
                    <img src={tool.imageUrl} alt={tool.name} className="w-full h-40 object-cover rounded-t-lg" />
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{tool.name}</CardTitle>
                      <Badge variant="secondary">{tool.category}</Badge>
                    </div>
                    <CardDescription className="text-sm line-clamp-2">{tool.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto pt-0">
                    <Button
                      className="w-full"
                      size="sm"
                      onClick={() => addToStash(tool)}
                      disabled={adding === tool.id || isStashed}
                      variant={isStashed ? "outline" : "default"} 
                    >
                      {adding === tool.id ? "Adding..." : isStashed ? "✓ Already in Stash" : "+ Add to Stash"} {/* o */}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}