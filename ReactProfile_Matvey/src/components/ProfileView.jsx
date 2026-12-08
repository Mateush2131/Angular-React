import { Link } from 'react-router-dom'
import SkillList from './SkillList'

export default function ProfileView({ profile }) {
  return (
    <section className="profile-card">
      <div className="profile-heading">
        <img
          className="avatar"
          src={profile.avatar || '/IMG_1461.jpeg'}
          alt="Аватар пользователя"
        />
        <div>
          <p className="eyebrow">Личный кабинет</p>
          <h1>{profile.name}</h1>
          <p className="muted">{profile.city}</p>
        </div>
      </div>

      <div className="details">
        <div className="detail-item">
          <span className="detail-label">Возраст</span>
          <strong>{profile.age}</strong>
        </div>
        <div className="detail-item">
          <span className="detail-label">Город</span>
          <strong>{profile.city}</strong>
        </div>
      </div>

      <div className="skills-section">
        <h2>Навыки</h2>
        <SkillList skills={profile.skills} />
      </div>

      <Link className="primary-button link-button" to="/profile/edit">
        Редактировать профиль
      </Link>
    </section>
  )
}
