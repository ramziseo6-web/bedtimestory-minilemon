import { useState } from 'react'
import { ArrowDown, ArrowUp, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { newMockId } from './mockData'
import { useAdminData } from './useAdminData'
import { EmptyState, Field, ImageThumb, Modal, PageHeader, StatusBadge } from '../AdminUI'

const blankQuestion = () => ({ question: '', options: ['', '', '', ''], answer: 0, explanation: '' })
const quizFields = [
  { name: 'title', label: 'Judul quiz', required: true },
  { name: 'description', label: 'Deskripsi', type: 'textarea' },
  { name: 'category', label: 'Kategori', type: 'select', options: ['Alam Semesta', 'Hewan', 'Tubuh Manusia', 'Bumi', 'Teknologi', 'Lingkungan'] },
  { name: 'ageRange', label: 'Target usia', placeholder: '7-10 tahun' },
  { name: 'thumbnail', label: 'Thumbnail' },
  { name: 'duration', label: 'Durasi (menit)', type: 'number', min: 1 },
  { name: 'status', label: 'Status', type: 'select', options: ['Draf', 'Terbit'] },
]

function AdminQuizPage() {
  const { data, setData } = useAdminData()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [modal, setModal] = useState(null)
  const [questionForm, setQuestionForm] = useState(null)
  const quizzes = data.quizzes.filter((quiz) => (!status || quiz.status === status) && quiz.title.toLowerCase().includes(query.toLowerCase()))

  const openQuiz = (quiz) => setModal({
    mode: 'form',
    original: quiz,
    values: quiz ? { ...quiz, questions: [...(quiz.questions || [])] } : { title: '', description: '', category: 'Alam Semesta', ageRange: '7-10 tahun', thumbnail: '', duration: 10, status: 'Draf', questions: [] },
  })
  const updateValue = (name, value) => setModal((current) => ({ ...current, values: { ...current.values, [name]: value } }))
  const saveQuiz = (event) => {
    event.preventDefault()
    const quiz = { ...modal.values, id: modal.original?.id || newMockId('quiz'), duration: Number(modal.values.duration || 0) }
    setData((current) => ({ ...current, quizzes: modal.original ? current.quizzes.map((row) => row.id === quiz.id ? quiz : row) : [quiz, ...current.quizzes] }))
    setModal(null)
  }
  const changeQuestion = (name, value) => setQuestionForm((current) => ({ ...current, [name]: value }))
  const saveQuestion = (event) => {
    event.preventDefault()
    if (!questionForm.question.trim() || questionForm.options.some((option) => !option.trim())) return
    const nextQuestions = [...modal.values.questions]
    if (questionForm.index === undefined) nextQuestions.push({ question: questionForm.question, options: questionForm.options, answer: Number(questionForm.answer), explanation: questionForm.explanation })
    else nextQuestions[questionForm.index] = { question: questionForm.question, options: questionForm.options, answer: Number(questionForm.answer), explanation: questionForm.explanation }
    setModal((current) => ({ ...current, values: { ...current.values, questions: nextQuestions } }))
    setQuestionForm(null)
  }
  const moveQuestion = (index, direction) => {
    const next = [...modal.values.questions]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setModal((current) => ({ ...current, values: { ...current.values, questions: next } }))
  }
  const removeQuestion = (index) => {
    if (!window.confirm('Hapus pertanyaan ini dari quiz?')) return
    setModal((current) => ({ ...current, values: { ...current.values, questions: current.values.questions.filter((_, i) => i !== index) } }))
  }
  const removeQuiz = (quiz) => {
    if (window.confirm(`Hapus quiz “${quiz.title}”?`)) setData((current) => ({ ...current, quizzes: current.quizzes.filter((item) => item.id !== quiz.id) }))
  }
  const toggleQuiz = (quiz) => setData((current) => ({ ...current, quizzes: current.quizzes.map((item) => item.id === quiz.id ? { ...item, status: item.status === 'Terbit' ? 'Draf' : 'Terbit' } : item) }))
  const preview = (quiz) => setModal({ mode: 'preview', values: quiz })

  return (
    <>
      <PageHeader eyebrow="MANAJEMEN KONTEN" title="Quiz Builder" description="Susun pertanyaan dan jawaban quiz di state lokal prototype." actions={<button type="button" className="admin-button is-primary" onClick={() => openQuiz(null)}><Plus size={16} /> Buat quiz</button>} />
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari quiz..." aria-label="Cari quiz" /></label>
          <label className="admin-select-wrap"><select aria-label="Filter status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Semua status</option><option>Terbit</option><option>Draf</option></select></label>
        </div>
        <div className="admin-quiz-grid">
          {quizzes.map((quiz) => <article className="admin-quiz-card" key={quiz.id}>
            <ImageThumb src={quiz.thumbnail} alt={quiz.title} className="admin-quiz-cover" />
            <div className="admin-quiz-card-body"><div className="admin-quiz-card-title"><h2>{quiz.title}</h2><StatusBadge>{quiz.status}</StatusBadge></div><p>{quiz.description || 'Belum ada deskripsi.'}</p><small>{quiz.category} · {quiz.ageRange} · {quiz.questions?.length || 0} pertanyaan</small></div>
            <div className="admin-row-actions"><button className="admin-icon-button" type="button" title="Pratinjau quiz" aria-label="Pratinjau quiz" onClick={() => preview(quiz)}><Eye size={16} /></button><button className="admin-icon-button" type="button" title="Edit quiz" aria-label="Edit quiz" onClick={() => openQuiz(quiz)}><Pencil size={16} /></button><button className="admin-icon-button" type="button" title="Terbitkan atau jadikan draf" aria-label="Ubah status quiz" onClick={() => toggleQuiz(quiz)}>{quiz.status === 'Terbit' ? 'D' : 'T'}</button><button className="admin-icon-button is-danger" type="button" title="Hapus quiz" aria-label="Hapus quiz" onClick={() => removeQuiz(quiz)}><Trash2 size={16} /></button></div>
          </article>)}
          {!quizzes.length && <EmptyState title="Quiz tidak ditemukan" />}
        </div>
      </section>

      {modal?.mode === 'form' && (
        <Modal title={modal.original ? 'Edit quiz' : 'Buat quiz'} description="Pertanyaan dan perubahan tersimpan lokal di browser." wide onClose={() => { setModal(null); setQuestionForm(null) }}>
          <form onSubmit={saveQuiz} className="admin-form-grid">
            {quizFields.map((field) => <Field key={field.name} field={field} value={modal.values[field.name]} onChange={updateValue} />)}
            <section className="admin-question-builder">
              <div className="admin-subsection-heading"><div><h3>Pertanyaan</h3><p>{modal.values.questions.length} pertanyaan ditambahkan</p></div><button type="button" className="admin-button is-quiet" onClick={() => setQuestionForm({ ...blankQuestion() })}><Plus size={15} /> Tambah pertanyaan</button></div>
              {modal.values.questions.map((question, index) => <article className="admin-question-row" key={`${question.question}-${index}`}>
                <span className="admin-episode-number">{String(index + 1).padStart(2, '0')}</span><div className="admin-question-copy"><strong>{question.question}</strong><small>Jawaban benar: {question.options[question.answer]}</small></div>
                <button className="admin-icon-button" type="button" aria-label="Naikkan pertanyaan" disabled={!index} onClick={() => moveQuestion(index, -1)}><ArrowUp size={16} /></button>
                <button className="admin-icon-button" type="button" aria-label="Turunkan pertanyaan" disabled={index === modal.values.questions.length - 1} onClick={() => moveQuestion(index, 1)}><ArrowDown size={16} /></button>
                <button className="admin-icon-button" type="button" aria-label="Edit pertanyaan" onClick={() => setQuestionForm({ ...question, index })}><Pencil size={16} /></button>
                <button className="admin-icon-button is-danger" type="button" aria-label="Hapus pertanyaan" onClick={() => removeQuestion(index)}><Trash2 size={16} /></button>
              </article>)}
              {!modal.values.questions.length && <p className="admin-form-note">Belum ada pertanyaan. Quiz dapat disimpan sebagai draf.</p>}
            </section>
            <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={() => { setModal(null); setQuestionForm(null) }}>Batal</button><button type="submit" className="admin-button is-primary">Simpan quiz</button></footer>
          </form>
        </Modal>
      )}
      {questionForm && (
        <Modal title={questionForm.index === undefined ? 'Tambah pertanyaan' : 'Edit pertanyaan'} onClose={() => setQuestionForm(null)} wide>
          <form className="admin-form-grid" onSubmit={saveQuestion}>
            <label className="admin-field admin-field-full"><span>Pertanyaan *</span><textarea rows="2" required value={questionForm.question} onChange={(event) => changeQuestion('question', event.target.value)} /></label>
            {questionForm.options.map((option, index) => <label className="admin-field" key={index}><span>Opsi {String.fromCharCode(65 + index)} *</span><input required value={option} onChange={(event) => changeQuestion('options', questionForm.options.map((value, i) => i === index ? event.target.value : value))} /></label>)}
            <label className="admin-field"><span>Jawaban benar *</span><select value={questionForm.answer} onChange={(event) => changeQuestion('answer', event.target.value)}>{questionForm.options.map((_, index) => <option value={index} key={index}>Opsi {String.fromCharCode(65 + index)}</option>)}</select></label>
            <label className="admin-field"><span>Penjelasan</span><textarea rows="2" value={questionForm.explanation} onChange={(event) => changeQuestion('explanation', event.target.value)} /></label>
            <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={() => setQuestionForm(null)}>Batal</button><button type="submit" className="admin-button is-primary">Simpan pertanyaan</button></footer>
          </form>
        </Modal>
      )}
      {modal?.mode === 'preview' && <Modal title="Pratinjau quiz" description={`${modal.values.category} · ${modal.values.duration} menit`} onClose={() => setModal(null)} wide>
        <div className="admin-quiz-preview"><h3>{modal.values.title}</h3><p>{modal.values.description}</p>{modal.values.questions?.length ? modal.values.questions.map((question, index) => <article key={index}><strong>{index + 1}. {question.question}</strong><ol type="A">{question.options.map((option, i) => <li key={i}>{option}{i === question.answer ? ' ✓' : ''}</li>)}</ol><small>{question.explanation}</small></article>) : <EmptyState title="Belum ada pertanyaan" />}</div>
      </Modal>}
    </>
  )
}

export default AdminQuizPage
