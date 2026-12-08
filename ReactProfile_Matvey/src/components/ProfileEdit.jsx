import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function ProfileEdit({ profile, onSave }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: profile.name,
    age: String(profile.age),
    city: profile.city,
    avatar: profile.avatar,
    skills: [...profile.skills],
  })
  const [newSkill, setNewSkill] = useState('')
  const [errors, setErrors] = useState({})

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function addSkill() {
    const value = newSkill.trim()
    if (!value) return

    setForm((current) => ({
      ...current,
      skills: [...current.skills, value],
    }))
    setNewSkill('')
  }

  function removeSkill(index) {
    setForm((current) => ({
      ...current,
      skills: current.skills.filter((_, skillIndex) => skillIndex !== index),
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}
    const age = Number(form.age)

    if (!form.name.trim()) {
      nextErrors.name = 'Введите имя'
    }

    if (!form.age.trim() || !Number.isInteger(age) || age < 1 || age > 120) {
      nextErrors.age = 'Возраст должен быть числом от 1 до 120'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    onSave({
      name: form.name.trim(),
      age,
      city: form.city.trim(),
      avatar: form.avatar.trim(),
      skills: form.skills,
    })
    navigate('/profile')
  }

  return (
    <section className="form-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Настройки</p>
          <h1>Редактирование профиля</h1>
        </div>
        <Link className="back-link" to="/profile">Назад</Link>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="name">Имя</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={updateField}
            placeholder="Ваше имя"
          />
          {errors.name && <span className="error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="age">Возраст</label>
          <input
            id="age"
            name="age"
            type="number"
            value={form.age}
            onChange={updateField}
            min="1"
            max="120"
          />
          {errors.age && <span className="error">{errors.age}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="city">Город</label>
          <input
            id="city"
            name="city"
            value={form.city}
            onChange={updateField}
            placeholder="Город"
          />
        </div>

        <div className="form-field">
          <label htmlFor="avatar">Ссылка на аватар</label>
          <input
            id="avatar"
            name="avatar"
            type="url"
            value={form.avatar}
            onChange={updateField}
            placeholder="https://example.com/avatar.jpg"
          />
        </div>

        <div className="form-field">
          <label>Навыки</label>
          <div className="skill-editor">
            <input
              value={newSkill}
              onChange={(event) => setNewSkill(event.target.value)}
              placeholder="Новый навык"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addSkill()
                }
              }}
            />
            <button className="secondary-button" type="button" onClick={addSkill}>
              Добавить
            </button>
          </div>

          {form.skills.length > 0 ? (
            <ul className="editable-skills">
              {form.skills.map((skill, index) => (
                <li key={`${skill}-${index}`}>
                  <span>{skill}</span>
                  <button
                    className="remove-button"
                    type="button"
                    onClick={() => removeSkill(index)}
                    aria-label={`Удалить навык ${skill}`}
                  >
                    Удалить
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted small-text">Список навыков пуст</p>
          )}
        </div>

        <div className="form-actions">
          <button className="primary-button" type="submit">Сохранить</button>
          <Link className="cancel-link" to="/profile">Отмена</Link>
        </div>
      </form>
    </section>
  )
}
