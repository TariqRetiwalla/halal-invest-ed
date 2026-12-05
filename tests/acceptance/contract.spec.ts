import { expect, test } from '@playwright/test';
import { PrismaClient } from '@prisma/client';

test('session and lesson access agree with the disposable student membership and saved state', async ({ request }) => {
  const denied = await request.get('/api/lessons');
  expect(denied.status()).toBe(401);
  expect(await denied.json()).toEqual({error: expect.any(String)});
  const login = await request.post('/api/auth/login', {data: {usernameOrEmail: 'fixture_student', password: 'FixtureOnly123!'}});
  expect(login.status()).toBe(200);
  const {user} = await login.json();
  const db = new PrismaClient();
  try {
    const student = await db.user.findUniqueOrThrow({where: { username: 'fixture_student' }, include: {classMembership: true, lessonProgress: true}});
    expect(user).toMatchObject({id: student.id, role: 'STUDENT'});
    expect(student.classMembership).not.toBeNull();
    expect(student.lessonProgress).toHaveLength(0);
    const response = await request.get('/api/lessons');
    expect(response.status()).toBe(200);
    const {lessons} = await response.json();
    expect(lessons).toEqual(expect.arrayContaining([
      expect.objectContaining({number: 1, accessible: true, completed: false, quizScore: null}),
      expect.objectContaining({number: 2, accessible: false, completed: false, quizScore: null}),
    ]));
  } finally {
    await db.$disconnect();
  }
});
