import { Clock, Play, Sparkles, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

function StoryCard({ story }) {
  const { id, title, badge, ageRange, duration, value, image, playable } = story
  const [imageFailed, setImageFailed] = useState(false)
  const hasImage = Boolean(image) && !imageFailed

  return (
    <article className="w-[250px] shrink-0 snap-start overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)] sm:w-[270px]">
      {hasImage ? (
        <div className="relative aspect-[4/3] overflow-hidden bg-lavender-100">
          <img src={image} alt={title} loading="lazy" decoding="async" className="h-full w-full object-cover" onError={() => setImageFailed(true)} />
          {badge ? <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-mint-400 px-2.5 py-1 text-xs font-semibold text-white"><Sparkles size={12} />{badge}</span> : null}
          {playable ? <Link to={`/cerita/${id}`} aria-label={`Buka cerita ${title}`} className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy-900 shadow-md transition-transform hover:scale-105"><Play size={16} fill="currentColor" className="ml-0.5" /></Link> : null}
        </div>
      ) : null}
      <div className="p-4">
        {((badge && !hasImage) || playable) ? (
          <div className="mb-2 flex items-center justify-between gap-2">
            {badge && !hasImage ? <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-mint-400 px-2.5 py-1 text-xs font-semibold text-white"><Sparkles size={12} />{badge}</span> : null}
            {playable ? <Link to={`/cerita/${id}`} aria-label={`Putar cerita ${title}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lavender-100 text-navy-900 hover:bg-lavender-200"><Play size={15} fill="currentColor" /></Link> : null}
          </div>
        ) : null}
        <h3 className="line-clamp-2 font-heading text-base font-semibold leading-snug text-ink-900">{title}</h3>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-600">
          {ageRange ? <span className="inline-flex items-center gap-1"><Users size={13} />{ageRange}</span> : null}
          {duration ? <span className="inline-flex items-center gap-1"><Clock size={13} />{duration}</span> : null}
          {value ? <span className="inline-flex items-center gap-1"><Sparkles size={13} />Nilai: {value}</span> : null}
        </div>
      </div>
    </article>
  )
}

export default StoryCard
