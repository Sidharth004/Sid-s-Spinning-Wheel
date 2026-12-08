"use client"

import { useEffect, useRef, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ImageIcon, ArrowRightIcon, ChevronDownIcon } from "lucide-react"
import type { SideQuest } from "@/data/portfolio"
import { QuestDetail } from "./QuestDetail"

interface SideQuestsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  sideQuests: SideQuest[];
  /* Open with this quest's write-up already expanded and scrolled to. */
  initialSlug?: string;
  autoExpand?: boolean;
}

export function SideQuestsModal({
  isOpen,
  onClose,
  title = "Side Quests",
  sideQuests,
  initialSlug,
  autoExpand = false,
}: SideQuestsModalProps) {
  // Newest first
  const orderedQuests = [...sideQuests].reverse()

  const [expandedId, setExpandedId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const expandedRef = useRef<HTMLDivElement>(null)

  /* Opened from the home-page marker: expand that quest straight away. */
  useEffect(() => {
    if (!isOpen) return
    if (!autoExpand || !initialSlug) {
      setExpandedId(null)
      return
    }
    setExpandedId(sideQuests.find((quest) => quest.slug === initialSlug)?.id ?? null)
  }, [isOpen, autoExpand, initialSlug, sideQuests])

  /* Bring the expanded card into view once it has rendered. */
  useEffect(() => {
    if (!expandedId || !expandedRef.current || !scrollRef.current) return
    const frame = requestAnimationFrame(() => {
      expandedRef.current?.scrollIntoView({ block: "start", behavior: "smooth" })
    })
    return () => cancelAnimationFrame(frame)
  }, [expandedId])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] max-h-[90vh] w-[1000px] p-0 overflow-hidden bg-white flex flex-col">
        <DialogHeader className="px-6 pt-4 pb-2 border-b bg-white z-10">
          <DialogTitle className="tracking-tight text-3xl font-bold text-gray-900 mb-6">
            {title}
          </DialogTitle>
        </DialogHeader>

        <div ref={scrollRef} className="flex-1 p-6 overflow-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {orderedQuests.map((quest) => {
              const hasDetail = Boolean(quest.detail)
              const isExpanded = hasDetail && expandedId === quest.id

              return (
                <div
                  key={quest.id}
                  ref={isExpanded ? expandedRef : undefined}
                  className={`border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow ${
                    isExpanded ? "md:col-span-2" : ""
                  }`}
                >
                  {/* Expanded, the card goes full width, so the image and the
                      summary sit side by side instead of stacking. */}
                  <div className={isExpanded ? "md:flex" : ""}>
                    <div
                      className={`bg-gray-100 flex items-center justify-center ${
                        isExpanded ? "h-64 md:h-auto md:w-2/5 md:min-h-[320px]" : "h-48"
                      }`}
                    >
                      {quest.image ? (
                        <img
                          src={quest.image}
                          alt={quest.title}
                          className={`w-full h-full ${
                            quest.imageFit === "contain" ? "object-contain" : "object-cover"
                          }`}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-400 h-full">
                          <ImageIcon className="h-12 w-12" />
                        </div>
                      )}
                    </div>

                    <div className={`p-4 ${isExpanded ? "md:flex-1" : ""}`}>
                      <h3 className="font-medium text-xl mb-2">{quest.title}</h3>
                      <p
                        className={`text-gray-600 mb-4 ${
                          isExpanded ? "" : "line-clamp-2"
                        }`}
                      >
                        {quest.description}
                      </p>

                      <div className={hasDetail ? "flex flex-col gap-2 sm:flex-row" : ""}>
                        <Button
                          variant="outline"
                          className="w-full justify-between border-gray-300 hover:bg-gray-50"
                          asChild
                        >
                          <a href={quest.ctaLink} target="_blank" rel="noopener noreferrer">
                            {quest.ctaText}
                            <ArrowRightIcon className="h-4 w-4 ml-2" />
                          </a>
                        </Button>

                        {hasDetail && (
                          <Button
                            variant="outline"
                            className="w-full justify-between border-gray-300 hover:bg-gray-50"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedId(isExpanded ? null : quest.id)
                            }
                          >
                            {isExpanded ? "Close the story" : "Read the story"}
                            <ChevronDownIcon
                              className={`h-4 w-4 ml-2 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && quest.detail && <QuestDetail detail={quest.detail} />}
                </div>
              )
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
