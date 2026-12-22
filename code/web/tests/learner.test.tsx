import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { AuthProvider } from '../src/auth/AuthContext';
import { theme } from '../src/theme';

const user = { id: 'u1', name: 'Lee Learner', email: 'lee@example.com', role: 'LEARNER', active: true };

const progress = {
  completedLessons: 0,
  totalLessons: 1,
  passedQuizzes: 0,
  totalQuizzes: 0,
  percent: 0,
  completed: false,
};

/** Answers by "METHOD /path", with the learner already signed in. */
function stubApi(routes: Record<string, readonly [number, unknown]>) {
  const all: Record<string, readonly [number, unknown]> = {
    'GET /api/auth/me': [200, { user }],
    ...routes,
  };
  const fetchMock = vi.fn(async (path: string, init?: RequestInit) => {
    const [status, body] = all[`${init?.method} ${path}`] ?? [
      404,
      { error: { code: 'NOT_FOUND', message: 'Item not found.' } },
    ];
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderApp(path: string) {
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('learner screens', () => {
  it('shows an empty catalog', async () => {
    stubApi({ 'GET /api/catalog': [200, { courses: [] }] });
    renderApp('/catalog');

    expect(await screen.findByText('No courses yet')).toBeInTheDocument();
  });

  it('enrolls in a course', async () => {
    const fetchMock = stubApi({
      'GET /api/courses/c1': [
        200,
        {
          course: {
            id: 'c1',
            title: 'Safety basics',
            description: 'Start here.',
            instructorName: 'Ina',
            lessonCount: 1,
            quizCount: 0,
            enrolled: false,
            lessons: [{ id: 'l1', title: 'Welcome' }],
            quizzes: [],
          },
        },
      ],
      'POST /api/courses/c1/enrollment': [
        201,
        { enrollment: { courseId: 'c1', enrolledAt: '2026-01-01T00:00:00.000Z' } },
      ],
    });
    renderApp('/courses/c1');

    await userEvent.click(await screen.findByTestId('enroll'));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/courses/c1/enrollment',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('completes a lesson and offers the certificate', async () => {
    stubApi({
      'GET /api/courses/c1/learn': [
        200,
        {
          course: {
            id: 'c1',
            title: 'Safety basics',
            lessons: [
              {
                id: 'l1',
                title: 'Welcome',
                content: 'Hello',
                videoUrl: null,
                position: 1,
                completed: false,
              },
            ],
            quizzes: [],
            progress,
            certificateId: null,
          },
        },
      ],
      'PUT /api/courses/c1/lessons/l1/completion': [
        200,
        {
          progress: { ...progress, completedLessons: 1, percent: 100, completed: true },
          certificate: { id: 'cert1' },
        },
      ],
    });
    renderApp('/courses/c1/learn');

    await userEvent.click(await screen.findByTestId('complete-lesson'));

    expect(await screen.findByTestId('certificate-banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Download certificate' })).toHaveAttribute(
      'href',
      '/api/certificates/cert1/pdf',
    );
  });

  it('needs every answer before submitting a quiz, then shows the result', async () => {
    const options = [
      { id: 'a', text: 'Yes' },
      { id: 'b', text: 'No' },
    ];
    stubApi({
      'GET /api/courses/c1/quizzes/q1': [
        200,
        {
          quiz: {
            id: 'q1',
            title: 'Check',
            passMark: 70,
            questions: [{ id: 'n1', text: 'Ready?', options }],
          },
        },
      ],
      'POST /api/courses/c1/quizzes/q1/attempts': [
        201,
        {
          result: { scorePercent: 100, passed: true, hasPassed: true },
          progress,
          certificate: null,
        },
      ],
    });
    renderApp('/courses/c1/quizzes/q1');

    expect(await screen.findByTestId('submit-quiz')).toBeDisabled();
    await userEvent.click(screen.getByRole('radio', { name: 'Yes' }));
    await userEvent.click(screen.getByTestId('submit-quiz'));

    expect(await screen.findByTestId('quiz-result')).toHaveTextContent('100%');
  });

  it('links each certificate to its PDF', async () => {
    stubApi({
      'GET /api/me/certificates': [
        200,
        {
          certificates: [
            {
              id: 'cert1',
              number: 'MLP-2026-ABCDEFGH',
              courseId: 'c1',
              courseTitle: 'Safety basics',
              learnerName: user.name,
              completedAt: '2026-01-02T00:00:00.000Z',
            },
          ],
        },
      ],
    });
    renderApp('/certificates');

    expect(await screen.findByRole('link', { name: 'Download PDF' })).toHaveAttribute(
      'href',
      '/api/certificates/cert1/pdf',
    );
  });
});
