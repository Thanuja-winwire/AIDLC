import { ThemeProvider } from '@mui/material/styles';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { AuthProvider } from '../src/auth/AuthContext';
import { theme } from '../src/theme';

const user = { id: 'i1', name: 'Ina', email: 'ina@example.com', role: 'INSTRUCTOR', active: true };

const lesson = { id: 'l1', title: 'Welcome', content: 'Hello', videoUrl: null, position: 1 };

const course = {
  id: 'c1',
  title: 'Safety basics',
  description: 'Start here.',
  instructorName: 'Ina',
  published: false,
  lessons: [] as (typeof lesson)[],
  quizzes: [],
};

/** Answers by "METHOD /path", with the instructor already signed in. */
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

function renderEditor() {
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={['/teach/courses/c1']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

function sentBody(fetchMock: ReturnType<typeof stubApi>, method: string, path: string) {
  const call = fetchMock.mock.calls.find(
    ([url, init]) => url === path && init?.method === method,
  );
  return JSON.parse(String(call?.[1]?.body));
}

describe('course editor', () => {
  it('cannot publish a course with no lessons', async () => {
    stubApi({ 'GET /api/manage/courses/c1': [200, { course }] });
    renderEditor();

    expect(await screen.findByTestId('publish')).toBeDisabled();
    expect(screen.queryByTestId('remove-course')).not.toBeInTheDocument();
  });

  it('publishes a course that has a lesson', async () => {
    const ready = { ...course, lessons: [lesson] };
    stubApi({
      'GET /api/manage/courses/c1': [200, { course: ready }],
      'POST /api/manage/courses/c1/publish': [200, { course: { ...ready, published: true } }],
    });
    renderEditor();

    await userEvent.click(await screen.findByTestId('publish'));

    expect(await screen.findByTestId('unpublish')).toBeInTheDocument();
    expect(screen.getByTestId('course-status')).toHaveTextContent('Published');
  });

  it('adds a lesson, sending an empty video link as null', async () => {
    const fetchMock = stubApi({
      'GET /api/manage/courses/c1': [200, { course }],
      'POST /api/manage/courses/c1/lessons': [201, { lesson }],
    });
    renderEditor();

    await userEvent.click(await screen.findByTestId('add-lesson'));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.type(dialog.getByRole('textbox', { name: /^Lesson title/ }), 'Welcome');
    await userEvent.type(dialog.getByRole('textbox', { name: /^Content/ }), 'Hello');
    await userEvent.click(dialog.getByTestId('save-lesson'));

    expect(sentBody(fetchMock, 'POST', '/api/manage/courses/c1/lessons')).toEqual({
      title: 'Welcome',
      content: 'Hello',
      videoUrl: null,
    });
  });

  it('builds a quiz with one correct answer and the default pass mark', async () => {
    const fetchMock = stubApi({
      'GET /api/manage/courses/c1': [200, { course }],
      'POST /api/manage/courses/c1/quizzes': [201, { quiz: { id: 'q1' } }],
    });
    renderEditor();

    await userEvent.click(await screen.findByTestId('add-quiz'));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.type(dialog.getByRole('textbox', { name: /^Quiz title/ }), 'Check');
    await userEvent.type(dialog.getByRole('textbox', { name: /^Question 1/ }), 'Ready?');
    await userEvent.type(dialog.getByRole('textbox', { name: /^Option 1/ }), 'No');
    await userEvent.type(dialog.getByRole('textbox', { name: /^Option 2/ }), 'Yes');
    await userEvent.click(
      dialog.getByRole('radio', { name: 'Mark option 2 of question 1 as correct' }),
    );
    await userEvent.click(dialog.getByTestId('save-quiz'));

    expect(sentBody(fetchMock, 'POST', '/api/manage/courses/c1/quizzes')).toEqual({
      title: 'Check',
      passMark: 70,
      questions: [
        {
          text: 'Ready?',
          options: [
            { text: 'No', isCorrect: false },
            { text: 'Yes', isCorrect: true },
          ],
        },
      ],
    });
  });
});
