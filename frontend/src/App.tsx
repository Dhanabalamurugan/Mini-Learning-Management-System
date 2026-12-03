import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import {
  ME_QUERY, COURSES_QUERY, MY_ENROLLMENTS_QUERY,
  SIGNUP_MUTATION, LOGIN_MUTATION, LOGOUT_MUTATION,
  CREATE_COURSE_MUTATION, ADD_LESSON_MUTATION,
  ENROLL_MUTATION, COMPLETE_LESSON_MUTATION,
} from "./graphql";

export default function App() {
  const [isSignup, setIsSignup] = useState(false);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", role: "STUDENT" });
  const [courseForm, setCourseForm] = useState({ title: "", description: "" });
  const [lessonForms, setLessonForms] = useState<Record<string, { title: string; content: string }>>({});
  const [errorMsg, setErrorMsg] = useState("");

  const { data: meData, loading: meLoading, refetch: refetchMe } = useQuery<any>(ME_QUERY);
  const { data: coursesData, refetch: refetchCourses } = useQuery<any>(COURSES_QUERY);
  const user = meData?.me;

  const { data: enrollData, refetch: refetchEnrollments } = useQuery<any>(MY_ENROLLMENTS_QUERY, {
    skip: user?.role !== "STUDENT",
  });

  const onError = (err: Error) => setErrorMsg(err.message);

  const [signup] = useMutation(SIGNUP_MUTATION, { onError, onCompleted: () => { setErrorMsg(""); refetchMe(); } });
  const [login] = useMutation(LOGIN_MUTATION, { onError, onCompleted: () => { setErrorMsg(""); refetchMe(); } });
  const [logout] = useMutation(LOGOUT_MUTATION, { onCompleted: () => refetchMe() });
  const [createCourse] = useMutation(CREATE_COURSE_MUTATION, {
    onError,
    onCompleted: () => { setCourseForm({ title: "", description: "" }); refetchCourses(); },
  });
  const [addLesson] = useMutation(ADD_LESSON_MUTATION, { onError, onCompleted: () => refetchCourses() });
  const [enroll] = useMutation(ENROLL_MUTATION, { onError, onCompleted: () => refetchEnrollments() });
  const [completeLesson] = useMutation(COMPLETE_LESSON_MUTATION, { onError, onCompleted: () => refetchEnrollments() });

  if (meLoading) return <p style={{ padding: 20 }}>Loading...</p>;

  // 1. AUTH VIEW (Logged Out)
  if (!user) {
    const handleAuth = (e: React.SyntheticEvent) => {
      e.preventDefault();
      if (isSignup) signup({ variables: { input: authForm } });
      else login({ variables: { input: { email: authForm.email, password: authForm.password } } });
    };

    return (
      <div style={{ maxWidth: 360, margin: "60px auto", fontFamily: "sans-serif" }}>
        <h2>{isSignup ? "Create Account" : "Mini LMS Login"}</h2>
        {errorMsg && <p style={{ color: "crimson" }}>{errorMsg}</p>}
        <form onSubmit={handleAuth} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {isSignup && (
            <>
              <input placeholder="Name" required value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} />
              <select value={authForm.role} onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}>
                <option value="STUDENT">Student</option>
                <option value="TEACHER">Teacher</option>
              </select>
            </>
          )}
          <input type="email" placeholder="Email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
          <input type="password" placeholder="Password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
          <button type="submit">{isSignup ? "Sign Up" : "Log In"}</button>
        </form>
        <button onClick={() => { setIsSignup(!isSignup); setErrorMsg(""); }} style={{ marginTop: 12 }}>
          {isSignup ? "Already have an account? Log In" : "Need an account? Sign Up"}
        </button>
      </div>
    );
  }

  // 2. DASHBOARD VIEW (Logged In)
  const enrollments = enrollData?.myEnrollments || [];

  return (
    <div style={{ maxWidth: 760, margin: "30px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #ddd", paddingBottom: 12 }}>
        <div>
          <strong>Mini LMS</strong> — {user.name} ({user.role})
        </div>
        <button onClick={() => logout()}>Logout</button>
      </header>

      {errorMsg && <p style={{ color: "crimson" }}>{errorMsg}</p>}

      {/* TEACHER: Create Course Form */}
      {user.role === "TEACHER" && (
        <section style={{ margin: "20px 0", padding: 14, border: "1px solid #ccc", borderRadius: 6 }}>
          <h3 style={{ marginTop: 0 }}>Create New Course</h3>
          <form
            onSubmit={(e) => { e.preventDefault(); createCourse({ variables: { input: courseForm } }); }}
            style={{ display: "flex", gap: 8 }}
          >
            <input placeholder="Course title" required value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} />
            <input placeholder="Short description" required style={{ flex: 1 }} value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} />
            <button type="submit">Create</button>
          </form>
        </section>
      )}

      {/* ALL COURSES LIST */}
      <h3>Courses</h3>
      {coursesData?.courses.map((course: any) => {
        const enrollment = enrollments.find((e: any) => e.course.id === course.id);
        const completedIds = new Set(enrollment?.completedLessons.map((l: any) => l.id) || []);
        const lForm = lessonForms[course.id] || { title: "", content: "" };

        return (
          <div key={course.id} style={{ border: "1px solid #ddd", borderRadius: 6, padding: 14, marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>{course.title}</strong> <small>by {course.teacher.name}</small>
                <p style={{ margin: "4px 0", color: "#555" }}>{course.description}</p>
              </div>

              {user.role === "STUDENT" && !enrollment && (
                <button onClick={() => enroll({ variables: { courseId: course.id } })}>Enroll</button>
              )}
              {user.role === "STUDENT" && enrollment && (
                <strong>Progress: {enrollment.progressPercentage}% ({enrollment.completedCount}/{enrollment.totalLessons})</strong>
              )}
            </div>

            {/* LESSONS */}
            <ul style={{ marginTop: 10 }}>
              {course.lessons.map((lesson: any) => {
                const done = completedIds.has(lesson.id);
                return (
                  <li key={lesson.id} style={{ marginBottom: 6 }}>
                    <span>{lesson.order}. <strong>{lesson.title}</strong>: {lesson.content} </span>
                    {user.role === "STUDENT" && enrollment && (
                      done
                        ? <span style={{ color: "green" }}>✓ Completed</span>
                        : <button onClick={() => completeLesson({ variables: { courseId: course.id, lessonId: lesson.id } })}>Mark Complete</button>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* TEACHER: Add Lesson to Course */}
            {user.role === "TEACHER" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addLesson({ variables: { input: { courseId: course.id, ...lForm } } });
                  setLessonForms({ ...lessonForms, [course.id]: { title: "", content: "" } });
                }}
                style={{ display: "flex", gap: 6, marginTop: 8 }}
              >
                <input placeholder="Lesson title" required value={lForm.title} onChange={(e) => setLessonForms({ ...lessonForms, [course.id]: { ...lForm, title: e.target.value } })} />
                <input placeholder="Lesson content" required style={{ flex: 1 }} value={lForm.content} onChange={(e) => setLessonForms({ ...lessonForms, [course.id]: { ...lForm, content: e.target.value } })} />
                <button type="submit">+ Add Lesson</button>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}
