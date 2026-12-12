import { Link } from 'react-router'
import { ArrowRight, CircleAlert, Lightbulb } from 'lucide-react'
import { byId } from '../data/exercises.ts'
import type { Exercise } from '../data/types.ts'

export function Technique({ exercise }: { exercise: Exercise }) {
  return (
    <div className="technique">
      <div className="panel panel-pad">
        <h2>How to do it</h2>
        <ol>
          {exercise.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <h3>
          <CircleAlert size={19} />
          Common mistakes
        </h3>
        <ul>
          {exercise.mistakes.map((mistake) => (
            <li key={mistake}>{mistake}</li>
          ))}
        </ul>
      </div>
      <div className="panel tip-box">
        <h3>
          <Lightbulb size={19} />
          Make it easier
        </h3>
        <p>{exercise.easier}</p>
        {exercise.alternativeId && (
          <Link className="text-link" to={`/exercises/${exercise.alternativeId}`}>
            {byId[exercise.alternativeId].name}
            <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  )
}
