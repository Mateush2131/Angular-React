export default function SkillList({ skills }) {
  if (skills.length === 0) {
    return <p className="muted">Навыки пока не добавлены</p>
  }

  return (
    <ul className="skill-list">
      {skills.map((skill, index) => (
        <li className="skill-tag" key={`${skill}-${index}`}>
          {skill}
        </li>
      ))}
    </ul>
  )
}
