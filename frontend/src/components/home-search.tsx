import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { FaMagnifyingGlass, FaWandMagicSparkles } from 'react-icons/fa6'

import { AIRecommendationDialog } from '#/components/ai-recommendation-dialog'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { Input } from '#/components/ui/input'

type HomeSearchProps = {
  query: string
  onSearch: (query: string) => void
}

export function HomeSearch({ query, onSearch }: HomeSearchProps) {
  const [inputValue, setInputValue] = useState(query)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    setInputValue(query)
  }, [query])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(inputValue.trim())
  }

  return (
    <>
      <Card className="mx-auto w-full max-w-4xl border-primary/10 shadow-sm">
        <CardContent className="flex flex-col gap-3 p-3 sm:flex-row sm:p-4">
          <form
            className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row"
            onSubmit={handleSubmit}
          >
            <div className="relative min-w-0 flex-1">
              <FaMagnifyingGlass
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label="Search jobs"
                className="h-12 rounded-lg pl-11"
                placeholder="Job title, skills, or keywords"
                value={inputValue}
                onChange={(event) => setInputValue(event.currentTarget.value)}
              />
            </div>
            <Button type="submit" className="min-h-12 px-6">
              Search jobs
            </Button>
          </form>
          <Button
            type="button"
            variant="outline"
            className="min-h-12 gap-2 border-primary/20 px-4 text-primary hover:text-primary"
            onClick={() => setDialogOpen(true)}
          >
            <FaWandMagicSparkles
              aria-hidden="true"
              className="size-4"
              data-icon="inline-start"
            />
            Get job recommendations
          </Button>
        </CardContent>
      </Card>
      <AIRecommendationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}
