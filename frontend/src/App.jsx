import { useState, useEffect } from 'react'
import { jsPDF } from 'jspdf'

import './App.css'

function App() {
  const [quizTopic, setQuizTopic] = useState('')
  const [quizQuestions, setQuizQuestions] = useState([])
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [notesTopic, setNotesTopic] = useState('')
  const [studyNotes, setStudyNotes] = useState('')
  const [notesLoading, setNotesLoading] = useState(false)
  const [page, setPage] = useState('home')
  const [authMode, setAuthMode] = useState('login')
  const [student, setStudent] = useState(null)
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('studentToken')

      if (!token) return

      try {
        const response = await fetch('https://ai-student-study-assistant-1.onrender.com/api/auth/verify', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (response.ok) {
          setStudent(data.student)
        } else {
          localStorage.removeItem('studentToken')
        }
      } catch (error) {
        console.error('Session verification failed:', error)
      }
    }

    verifySession()
  }, [])
  const handleLogout = () => {
    localStorage.removeItem('studentToken')
    setStudent(null)
    setPage('home')
    setStudentEmail('')
    setStudentPassword('')
  }
  const [authLoading, setAuthLoading] = useState(false)
  const [studentName, setStudentName] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [studentPassword, setStudentPassword] = useState('')
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('chatHistory')) || []
    } catch {
      return []
    }
  })
  const [loading, setLoading] = useState(false)
  // STUDY PROGRESS TRACKER
  const [studyTasks, setStudyTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('studyTasks')) || []
    } catch {
      return []
    }
  })

  const [newStudyTask, setNewStudyTask] = useState('')
  const handleAuth = async (e) => {
    e.preventDefault()
    setAuthLoading(true)

    try {
      const endpoint = authMode === 'login' ? 'login' : 'register'

      const response = await fetch(`https://ai-student-study-assistant-1.onrender.com/api/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('studentToken')}`
        },
        body: JSON.stringify({
          name: studentName,
          email: studentEmail,
          password: studentPassword
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Authentication failed')
        return
      }

      if (authMode === 'register') {
        alert('Registration successful! Please log in.')
        setAuthMode('login')
        setStudentPassword('')
        return
      }

      localStorage.setItem('studentToken', data.token)
      setStudent(data.student)
      setPage('home')
      setStudentPassword('')
      alert('Login successful!')
    } catch (error) {
      alert('Cannot connect to server. Please check your backend.')
    } finally {
      setAuthLoading(false)
    }
  }
  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(messages))
  }, [messages])
  useEffect(() => {
    const loadStudyTasks = async () => {
      if (!student) {
        setStudyTasks([])
        return
      }

      try {
        const response = await fetch(
          'https://ai-student-study-assistant-1.onrender.com/api/study-tasks',
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('studentToken')}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Could not load study tasks')
        }

        setStudyTasks(data)
      } catch (error) {
        console.error('Loading study tasks failed:', error)
        alert(error.message)
      }
    }

    loadStudyTasks()
  }, [student])
  const sendMessage = async () => {
    const userQuestion = question.trim()
    console.log("SEND MESSAGE FUNCTION CALLED");

    if (!userQuestion || loading) return

    setMessages(prev => [
      ...prev,
      { text: userQuestion, sender: 'student' }
    ])

    setQuestion('')
    setLoading(true)

    try {
      console.log("FETCH STARTED");
      const response = await fetch(
        'https://ai-student-study-assistant-1.onrender.com/api/ai/ask',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('studentToken')}`
          },
          body: JSON.stringify({
            question: userQuestion
          })
        }
      )
      console.log("FETCH RESPONSE:", response.status);

      const text = await response.text()
      console.log("BACKEND RESPONSE:", text);

      let data

      try {
        data = JSON.parse(text)
      } catch {
        throw new Error(
          'Backend returned HTML instead of JSON. Check your API route.'
        )
      }

      if (!response.ok) {
        throw new Error(data.message || 'AI request failed')
      }

      setMessages(prev => [
        ...prev,
        { text: data.answer, sender: 'ai' }
      ])

    } catch (error) {
      console.error('AI Error:', error)

      setMessages(prev => [
        ...prev,
        {
          text: 'Sorry, something went wrong: ' + error.message,
          sender: 'ai'
        }
      ])
    } finally {
      setLoading(false)
    }
  }
  const addStudyTask = async () => {
    const task = newStudyTask.trim()

    if (!task) return

    try {
      const response = await fetch(
        'https://ai-student-study-assistant-1.onrender.com/api/study-tasks',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('studentToken')}`
          },
          body: JSON.stringify({ title: task })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not add task')
      }

      setStudyTasks(prev => [...prev, data])
      setNewStudyTask('')
    } catch (error) {
      alert(error.message)
    }
  }
  const toggleStudyTask = async (id) => {
    const task = studyTasks.find(item => item._id === id)

    if (!task) return

    try {
      const response = await fetch(
        `https://ai-student-study-assistant-1.onrender.com/api/study-tasks/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('studentToken')}`
          },
          body: JSON.stringify({
            completed: !task.completed
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update task')
      }

      setStudyTasks(prev =>
        prev.map(item => item._id === id ? data : item)
      )
    } catch (error) {
      alert(error.message)
    }
  }
  const deleteStudyTask = async (id) => {
    try {
      const response = await fetch(
        `https://ai-student-study-assistant-1.onrender.com/api/study-tasks/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('studentToken')}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete task')
      }

      setStudyTasks(prev =>
        prev.filter(task => task._id !== id)
      )
    } catch (error) {
      alert(error.message)
    }
  }
  // CALCULATE STUDY PROGRESS
  const completedTasks = studyTasks.filter(
    task => task.completed
  ).length

  const totalTasks = studyTasks.length
  const pendingTasks = totalTasks - completedTasks

  const progressPercentage = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100)
  const generateQuiz = async () => {
    if (!quizTopic.trim() || quizLoading) return

    setQuizLoading(true)
    setQuizQuestions([])
    setSelectedAnswers({})
    setQuizSubmitted(false)

    try {
      const response = await fetch(
        'https://ai-student-study-assistant-1.onrender.com/api/ai/quiz',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('studentToken')}`
          },
          body: JSON.stringify({ topic: quizTopic })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Quiz generation failed')
      }

      setQuizQuestions(data.questions)
    } catch (error) {
      alert(error.message)
    } finally {
      setQuizLoading(false)
    }
  }

  // STUDY NOTES GENERATOR
  const generateNotes = async () => {
    if (!notesTopic.trim() || notesLoading) return

    setNotesLoading(true)
    setStudyNotes('')

    try {
      const response = await fetch(
        'https://ai-student-study-assistant-1.onrender.com/api/ai/notes',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('studentToken')}`
          },
          body: JSON.stringify({ topic: notesTopic })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Notes generation failed')
      }

      setStudyNotes(data.notes)
    } catch (error) {
      alert(error.message)
    } finally {
      setNotesLoading(false)
    }
  }

  // PDF DOWNLOAD
  const downloadNotesPDF = () => {
    if (!studyNotes) return

    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('AI Study Notes', 20, 20)
    doc.setFontSize(12)

    const lines = doc.splitTextToSize(studyNotes, 170)
    let y = 35

    lines.forEach((line) => {
      if (y > 270) {
        doc.addPage()
        y = 20
      }

      doc.text(line, 20, y)
      y += 7
    })

    doc.save('Study-Notes.pdf')
  }
  return (
    <div className="app">
      <header>
        <h2>🎓 AI Student Study Assistant</h2>
        <nav>
          {student && (
            <>
              <a href="#" onClick={() => setPage('home')}>Home</a>
              <a href="#" onClick={() => setPage('dashboard')}>Dashboard</a>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </nav>
      </header>
      {!student && (
        <main className="auth-container">
          <h1>🎓 Student {authMode === 'login' ? 'Login' : 'Register'}</h1>

          <form onSubmit={handleAuth}>
            {authMode === 'register' && (
              <input
                type="text"
                placeholder="Enter your name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Enter your email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Enter your password"
              value={studentPassword}
              onChange={(e) => setStudentPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={authLoading}>
              {authLoading ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>

          <p>
            {authMode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
          </p>

          <button
            onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
          >
            {authMode === 'login' ? 'Create Account' : 'Back to Login'}
          </button>
        </main>
      )}
      {student && page === 'home' && (
        <main>
          <h1>Welcome to Your Smart Study Assistant</h1>
          <p>Learn smarter, manage your studies, and achieve your goals with AI.</p>
          <button onClick={() => setPage('dashboard')}>
            Start Learning
          </button>
        </main>
      )}

      {student && page === 'dashboard' && (
        <main>
          <h1>Student Dashboard 🎓</h1>
          <p>Welcome to your learning space!</p>

          <div className="features">
            <div className="card">
              <h3>📚 Study Materials</h3>
              <p>Explore your learning resources.</p>
            </div>

            <div className="card" onClick={() => setPage('chat')}>
              <h3>🤖 AI Assistant</h3>
              <p>Click here to ask questions.</p>
            </div>



            <div className="card">
              <h3>📅 Study Planner</h3>
              <p>Plan your study schedule.</p>
            </div>
          </div>
          <div className="card" onClick={() => setPage('quiz')}>
            <h3>📝 Quiz</h3>
            <p>Practice your knowledge.</p>
          </div>
          <div className="card" onClick={() => setPage('notes')}>
            <h3>📖 Study Notes Generator</h3>
            <p>Generate easy study notes on any topic.</p>
          </div>
          <div className="card" onClick={() => setPage('progress')}>
            <h3>📊 Study Progress Tracker</h3>
            <p>Track your daily study progress.</p>
          </div>
        </main>
      )}

      {student && page === 'chat' && (
        <main>
          <div className="chat-header">
            <div className="bot-icon">🤖</div>

            <div className="header-info">
              <h1>AI Study Assistant</h1>
              <p><span className="online-dot"></span> Online • Ready to help</p>
            </div>
          </div>
          <button
            className="new-chat-btn"
            onClick={() => {
              setMessages([])
              setQuestion('')
              localStorage.removeItem('chatHistory')
            }}
          >
            + New Chat
          </button>

          <div className="chat-box">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`message ${msg.sender === 'student' ? 'student-message' : 'ai-message'
                  }`}
              >
                <b>{msg.sender === 'student' ? 'You' : 'AI'}:</b>
                <span>{msg.text}</span>
              </div>
            ))}


            {loading && (
              <div className="message ai-message typing-message">
                <b>AI:</b>
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </div>

          <div className="chat-input-area">
            <input
              type="text"
              placeholder="Ask me anything..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendMessage()
              }}
            />

            <button onClick={sendMessage} disabled={loading || !question.trim()}>
              {loading ? 'Thinking...' : '➤ Send'}
            </button>
          </div>

          <br /><br />

          <button
            onClick={() => {
              setMessages([])
              setQuestion('')
              localStorage.removeItem('chatHistory')
            }}
          >
            🗑️ Clear Chat
          </button>
          <button onClick={() => setPage('dashboard')}>
            Back to Dashboard
          </button>
        </main>
      )}
      {student && page === 'quiz' && (
        <main>
          <h1>📝 AI Quiz Generator</h1>
          <p>Enter a topic to generate your quiz!</p>

          <input
            type="text"
            placeholder="Enter topic (e.g. Artificial Intelligence)"
            value={quizTopic}
            onChange={(e) => setQuizTopic(e.target.value)}
          />

          <button
            onClick={generateQuiz}
            disabled={quizLoading || !quizTopic.trim()}
          >
            {quizLoading ? 'Generating...' : 'Generate Quiz'}
          </button>

          {quizQuestions.map((q, index) => (
            <div className="card" key={index}>
              <h3>{index + 1}. {q.question}</h3>

              {q.options.map((option, optionIndex) => (
                <label key={optionIndex} style={{ display: 'block', margin: '10px' }}>
                  <input
                    type="radio"
                    name={`question-${index}`}
                    checked={selectedAnswers[index] === option}
                    disabled={quizSubmitted}
                    onChange={() =>
                      setSelectedAnswers(prev => ({
                        ...prev,
                        [index]: option
                      }))
                    }
                  />
                  {option}
                </label>
              ))}

              {quizSubmitted && (
                <p>
                  {selectedAnswers[index] === q.correctAnswer
                    ? '✅ Correct!'
                    : `❌ Correct answer: ${q.correctAnswer}`}
                </p>
              )}

              {quizSubmitted && <p>{q.explanation}</p>}
            </div>
          ))}

          {quizQuestions.length > 0 && !quizSubmitted && (
            <button onClick={() => setQuizSubmitted(true)}>
              Submit Quiz
            </button>
          )}

          {quizSubmitted && (
            <h2>
              Your Score: {
                quizQuestions.filter(
                  (q, index) =>
                    selectedAnswers[index] === q.correctAnswer
                ).length
              } / {quizQuestions.length}
            </h2>
          )}

          <button onClick={() => setPage('dashboard')}>
            Back to Dashboard
          </button>
        </main>
      )}
      {student && page === 'notes' && (
        <main>
          <h1>📖 AI Study Notes Generator</h1>
          <p>Enter a topic to generate easy-to-understand study notes.</p>

          <input
            type="text"
            placeholder="Enter a topic"
            value={notesTopic}
            onChange={(e) => setNotesTopic(e.target.value)}
          />

          <button
            onClick={generateNotes}
            disabled={notesLoading || !notesTopic.trim()}
          >
            {notesLoading ? 'Generating...' : 'Generate Notes'}
          </button>

          {studyNotes && (
            <div className="card">
              <h2>Your Study Notes</h2>
              <pre style={{ whiteSpace: 'pre-wrap' }}>
                {studyNotes}
              </pre>
              <button onClick={downloadNotesPDF}>
                📥 Download Notes as PDF
              </button>
            </div>
          )}

          <button onClick={() => setPage('dashboard')}>
            Back to Dashboard
          </button>
        </main>
      )}
      {student && page === 'progress' && (
        <main>
          <h1>📊 Study Progress Tracker</h1>

          <h2>My Study Progress</h2>
          <div className="stats-container">
            <div className="card">
              <h3>Total Tasks</h3>
              <h2>{totalTasks}</h2>
            </div>

            <div className="card">
              <h3>Completed Tasks</h3>
              <h2>{completedTasks}</h2>
            </div>

            <div className="card">
              <h3>Pending Tasks</h3>
              <h2>{pendingTasks}</h2>
            </div>

            <div className="card">
              <h3>Study Progress</h3>
              <h2>{progressPercentage}%</h2>
            </div>
          </div>

          <h3>
            {completedTasks} / {totalTasks} Tasks Completed
          </h3>

          <h2>{progressPercentage}%</h2>

          <progress
            value={progressPercentage}
            max="100"
            style={{ width: '100%', height: '20px' }}
          />

          <h2>Add Study Task</h2>

          <input
            type="text"
            placeholder="Enter your study task"
            value={newStudyTask}
            onChange={(e) => setNewStudyTask(e.target.value)}
          />

          <button onClick={addStudyTask}>
            Add Task
          </button>

          <h2>My Tasks</h2>

          {studyTasks.map(task => (
            <div className="card" key={task._id}>
              <label>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleStudyTask(task._id)}
                />
                {task.title}
              </label>

              <button onClick={() => deleteStudyTask(task._id)}>
                🗑️ Delete
              </button>
            </div>
          ))}

          <button onClick={() => setPage('dashboard')}>
            Back to Dashboard
          </button>
        </main>
      )}

    </div>
  )
}

export default App