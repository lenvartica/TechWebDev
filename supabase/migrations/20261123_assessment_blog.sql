-- Migration 5: practice grading (per-question marks for everyone) + starter blog articles.
-- ADDITIVE ONLY. Safe to re-run. Run after the earlier migrations.

-- Practice grading: returns the score and which questions were right, never the answer key itself.
-- Guests can check answers; saving progress and certificates still require sign-in (complete_lesson).
create or replace function public.grade_preview(p_lesson_slug text, p_answers jsonb)
returns table(score integer, results boolean[])
language plpgsql stable security definer set search_path = ''
as $$
declare
  expected integer[]; n integer; i integer; ok boolean[] := '{}'; hit integer := 0; picked integer;
begin
  select answer_keys into expected from public.lesson_answer_keys where lesson_slug = p_lesson_slug;
  if expected is null then raise exception 'Lesson assessment not found'; end if;
  n := cardinality(expected);
  if jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) <> n then raise exception 'Answer every question before submitting'; end if;
  for i in 1..n loop
    begin picked := (p_answers ->> (i - 1))::integer; exception when others then picked := -1; end;
    ok := ok || (picked = expected[i]);
    if picked = expected[i] then hit := hit + 1; end if;
  end loop;
  return query select round(hit * 100.0 / n)::integer, ok;
end $$;
revoke all on function public.grade_preview(text, jsonb) from public;
grant execute on function public.grade_preview(text, jsonb) to anon, authenticated;

-- Starter articles (original content) so /blog/ is never empty. Edit or unpublish them in the admin Articles tab.
insert into public.cms_articles (slug, title, description, content_md, author, category, tags, status, published_at) values
('how-to-start-learning-web-development', 'How to start learning web development', 'A calm, practical plan for your first 30 days of learning HTML, CSS and JavaScript.',
$md$## Start small, start today

You do not need a powerful computer or paid tools. A browser and a text editor are enough.

## A 30-day plan

- **Week 1:** HTML. Build a page about yourself with headings, lists, links and an image.
- **Week 2:** CSS. Style that page: colours, spacing, then a flexbox layout.
- **Week 3:** JavaScript. Make a button change something on the page.
- **Week 4:** Build one small project and put it online.

## Habits that help

- Code a little every day. Twenty minutes beats a four-hour weekend session.
- Type the code yourself instead of copying it.
- Break things on purpose, then fix them.
- Keep MDN open in a tab. It is the best free reference.

## Keep going

Follow the free courses on TechsWebDev in order, keep your streak alive and celebrate small wins.$md$, 'TECHS WEB DEV SCHOOL', 'web-development', array['beginners','html','css','javascript'], 'published', now()),
('cybersecurity-basics-everyone-should-know', 'Cybersecurity basics everyone should know', 'Six habits that protect your accounts and devices, explained in plain language.',
$md$## Security starts with habits

Most attacks succeed because of weak habits, not clever hacking. These six habits stop the majority of them.

## The six habits

- **Use a password manager** and a unique password for every account.
- **Turn on two-factor authentication** for email, banking and social accounts.
- **Update your devices.** Updates fix known security holes.
- **Think before you click.** Phishing messages create urgency on purpose.
- **Back up what matters** to a second place.
- **Use public Wi-Fi carefully.** Prefer mobile data for sensitive tasks.

## Learning security the right way

Ethical hacking means testing only systems you own or have written permission to test. Practise in legal labs and read the free PDF courses in our library.$md$, 'TECHS WEB DEV SCHOOL', 'cybersecurity', array['security','beginners','safety'], 'published', now()),
('why-semantic-html-matters', 'Why semantic HTML matters', 'Meaningful elements make pages easier to use, easier to find and easier to maintain.',
$md$## Meaning, not just looks

Semantic elements such as header, nav, main, article and footer describe what content is. Browsers, search engines and screen readers all use that meaning.

## Three quick wins

- Use one h1 and keep headings in order.
- Use button for actions and a for navigation.
- Give every image useful alt text and every input a label.

## Test it

Press Tab through your page. If you can reach and use everything with the keyboard, you are on the right track.$md$, 'TECHS WEB DEV SCHOOL', 'web-development', array['html','accessibility'], 'published', now()),
('debugging-like-a-detective', 'Debugging like a detective', 'A repeatable method for finding bugs without panic.',
$md$## Stay calm and be curious

Bugs are normal. The skill is finding them quickly.

## The method

- **Reproduce** the problem and write down the exact steps.
- **Read the error message.** It usually names the file and line.
- **Isolate.** Remove code until the bug disappears, then add it back.
- **Print values** with console.log to check your assumptions.
- **Change one thing at a time** and test again.
- **Explain it aloud.** Talking it through often reveals the mistake.

## After the fix

Write down what caused it. You will recognise the pattern next time.$md$, 'TECHS WEB DEV SCHOOL', 'productivity', array['debugging','javascript'], 'published', now())
on conflict (slug) do nothing;
