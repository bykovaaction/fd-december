const calendar = document.querySelector('#calendar');

// Number of paragraphs in each editorially marked request, after its heading.
const requestLengths = { 2: 4, 5: 2, 7: 4, 9: 3, 11: 5, 13: 7, 17: 4, 21: 9, 23: 8, 25: 4, 27: 5 };

const dailyPosts = Array.isArray(window.decemberPosts)
  ? new Map(window.decemberPosts.map(post => [post.date, post]))
  : null;

function appendInline(parent, text) {
  // The source uses bold spans, HTTP(S) Markdown links and a space entity.
  const tokens = /\*\*([^*]+)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|&#x20;/gi;
  let cursor = 0;

  for (const match of text.matchAll(tokens)) {
    parent.append(text.slice(cursor, match.index));
    if (match[1] !== undefined) {
      const strong = document.createElement('strong');
      appendInline(strong, match[1]);
      parent.append(strong);
    } else if (match[2] !== undefined) {
      const link = document.createElement('a');
      link.href = match[3];
      link.textContent = match[2];
      parent.append(link);
    } else {
      parent.append(' ');
    }
    cursor = match.index + match[0].length;
  }

  parent.append(text.slice(cursor));
}

let stopButtonAnimation;

function showPost(post) {
  const article = document.createElement('article');
  article.className = 'post-card';
  const header = document.createElement('header');
  header.className = 'post-header';
  const cover = document.createElement('img');
  cover.className = 'cover';
  cover.src = `./${String(post.number).padStart(2, '0')}.jpg`;
  cover.alt = '';
  cover.width = 450;
  cover.height = 450;

  const [title, ...paragraphs] = post.text.split(/\r?\n\r?\n/);
  const displayTitle = title.replace(/^(?:#{1,6}\s+)?\d+\/31\s*/, '');
  const intro = document.createElement('div');
  intro.className = 'post-intro';
  const coverTitle = document.createElement('span');
  appendInline(coverTitle, displayTitle);
  cover.alt = coverTitle.textContent;

  const content = document.createElement('div');
  content.className = 'post-text';
  content.tabIndex = 0;
  content.setAttribute('role', 'region');
  content.setAttribute('aria-label', 'Текст публикации');
  const textHeading = document.createElement('h1');
  appendInline(textHeading, displayTitle);
  content.append(textHeading);
  const requestLength = requestLengths[post.number] ?? 0;
  const requestHeading = paragraphs.findIndex(block => block.trim() === '**Запрос к ИИ**');
  const request = document.createElement('div');
  request.className = 'post-request';
  paragraphs.forEach((block, index) => {
    const paragraph = document.createElement('p');
    const inRequest = requestHeading >= 0 && index > requestHeading && index <= requestHeading + requestLength;
    const text = inRequest ? block.replace(/^\*([^*][\s\S]*?)\*$/, '$1') : block;
    const item = text.match(/^([🔸✅•⚪❄🌱🌷🌿☀]\uFE0F*)[ \t\u00a0]+([\s\S]+)$/u);
    if (item) {
      paragraph.className = 'post-list-item';
      const marker = document.createElement('span');
      marker.textContent = item[1] + ' ';
      const label = document.createElement('span');
      appendInline(label, item[2]);
      paragraph.append(marker, label);
    } else {
      appendInline(paragraph, text);
    }
    if (inRequest && index === requestHeading + 1) content.append(request);
    (inRequest ? request : content).append(paragraph);
    if (index === requestHeading && requestLength) {
      paragraph.className = 'post-request-heading';
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'post-copy';
      copy.textContent = 'Скопировать запрос';
      const status = document.createElement('span');
      status.className = 'post-copy-status';
      status.setAttribute('role', 'status');
      copy.addEventListener('click', async () => {
        const plainText = Array.from(request.children, item => item.textContent).join('\n\n');
        status.textContent = '';
        try {
          await navigator.clipboard.writeText(plainText);
          status.textContent = 'Скопировано';
        } catch {
          const selection = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(request);
          selection.removeAllRanges();
          selection.addRange(range);
          status.textContent = 'Текст выделен. Нажмите ⌘C или Ctrl+C.';
        }
      });
      paragraph.append(copy, status);
    }
  });

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'post-toggle';
  toggle.textContent = 'Открыть окошко';
  const textSlide = document.createElement('div');
  textSlide.className = 'post-slide';
  textSlide.hidden = true;
  toggle.setAttribute('aria-controls', 'post-slide');
  textSlide.id = 'post-slide';

  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'post-back';
  back.textContent = '← К обложке';

  toggle.addEventListener('click', () => {
    header.hidden = true;
    textSlide.hidden = false;
    content.scrollTop = 0;
    content.focus();
  });
  back.addEventListener('click', () => {
    textSlide.hidden = true;
    header.hidden = false;
    toggle.focus();
  });

  intro.append(toggle);
  header.append(cover, intro);
  textSlide.append(back, content);
  article.append(header, textSlide);
  calendar.replaceChildren(article);
  stopButtonAnimation = addButtonAccent(toggle, decemberButtonSchedule[post.number - 1]);
}

function showPlaceholderImage(filename, alt) {
  const image = document.createElement('img');
  image.className = 'cover';
  image.src = `./${filename}`;
  image.alt = alt;
  image.width = 757;
  image.height = 450;
  calendar.replaceChildren(image);
}

function showPlaceholder(title) {
  const panel = document.createElement('div');
  panel.className = 'placeholder';
  const heading = document.createElement('h1');
  heading.textContent = title;
  panel.append(heading);
  calendar.replaceChildren(panel);
}

function showDate(date) {
  stopButtonAnimation?.();
  stopButtonAnimation = undefined;

  if (date < '2026-12-01') {
    showPlaceholderImage('zaglushka1.png', 'Первое окошко откроется 1 декабря.');
    return;
  }

  if (date >= '2027-01-01') {
    showPlaceholderImage('zaglushka2.png', 'Декабрьский календарь завершился. С Новым годом!');
    return;
  }

  const post = dailyPosts?.get(date);
  if (post) {
    showPost(post);
  } else if (dailyPosts) {
    showPlaceholder('Публикация пока недоступна');
  } else {
    showPlaceholder('Не удалось загрузить публикацию');
  }
}
